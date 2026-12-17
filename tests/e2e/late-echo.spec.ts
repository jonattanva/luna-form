import { expect, test, type Locator, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { captureValueChanges, lastEventFor } from './support/value-changes'

// A controlled host hands each report back through `value`: the echo of what
// the field just said. A host whose store answers a task later can hand that
// echo back after the user has typed the next letter, so the field holds
// `ab` while the host still says `a`. That `a` is not the host changing its
// mind, it is the host catching up, and the field must not take it: taking it
// drops the `b`, and every later letter is typed into the shortened text.
//
// `host.holdEcho` makes the delay deterministic: the page keeps every report
// back until the test releases it, oldest first, through `window.__lunaEcho`.
// `window.__lunaWrite` is the host writing values of its own, by code.
//
// Every release also writes `marker`, in the same update. The field under test
// and `marker` read the host's value in the same commit, so once `marker`
// shows what was written, whatever the field did with its echo has happened.
// That is what lets a test assert that something did NOT change without
// waiting a fixed time.

type Host = Window & {
  __lunaEcho?: () => number
  __lunaWrite?: (values: Record<string, unknown>) => void
}

const MARKER = { label: 'Marker', name: 'marker', type: 'input/text' }

function form(
  fields: ReadonlyArray<Record<string, unknown>>,
  host: Record<string, unknown> = {}
) {
  return JSON.stringify({
    host: { holdEcho: true, ...host },
    sections: [{ fields: [...fields, MARKER] }],
  })
}

let releases = 0

// Writes `values` as the host, by code, and waits until the form has read it.
async function write(page: Page, values: Record<string, unknown>) {
  const marker = `w${++releases}`
  await page.evaluate((written) => (window as Host).__lunaWrite?.(written), {
    ...values,
    marker,
  })
  await expect(page.locator('input[name="marker"]')).toHaveValue(marker)
}

// Hands the form the oldest report the host held back, and waits until the
// form has read it. Returns how many are still held.
async function echo(page: Page): Promise<number> {
  const marker = `e${++releases}`
  const left = await page.evaluate((marker) => {
    const host = window as Host
    const remaining = host.__lunaEcho?.() ?? 0
    host.__lunaWrite?.({ marker })
    return remaining
  }, marker)
  await expect(page.locator('input[name="marker"]')).toHaveValue(marker)
  return left
}

async function echoAll(page: Page) {
  while ((await echo(page)) > 0) {
    // Released one at a time, each read before the next.
  }
}

async function open(page: Page, definition: string) {
  await inject(page, definition)
  await page.goto('/reactive')
  await expect(page.locator('input[name="marker"]')).toBeVisible()
}

// What a field shows, read the way its control holds it: a native control by
// its value, an editable `div` by its text.
async function expectShown(control: Locator, text: string) {
  const editable = await control.evaluate(
    (element) => element.getAttribute('contenteditable') !== null
  )
  if (editable) {
    await expect(control).toHaveText(text)
  } else {
    await expect(control).toHaveValue(text)
  }
}

// Puts the caret after the text. `End` does not move it on every platform.
async function caretToEnd(input: Locator) {
  await input.focus()
  await input.evaluate((element) => {
    if (element instanceof HTMLInputElement) {
      element.setSelectionRange(element.value.length, element.value.length)
    }
  })
}

const CONTROLS = [
  {
    type: 'input/text',
    control: (page: Page) => page.locator('input[name="label"]'),
  },
  {
    type: 'textarea',
    control: (page: Page) => page.locator('textarea[name="label"]'),
  },
  {
    type: 'input/expression',
    control: (page: Page) => page.getByRole('textbox', { name: 'Label' }),
  },
] as const

test.describe('Late echo of a field value', { tag: ['@e2e'] }, () => {
  for (const { type, control } of CONTROLS) {
    test(`keeps every letter of ${type} when the echo arrives after the next one`, async ({
      page,
    }) => {
      const events = captureValueChanges(page)
      await open(page, form([{ label: 'Label', name: 'label', type }]))
      const field = control(page)

      await field.click()
      await page.keyboard.type('ab')
      await expectShown(field, 'ab')

      // The host says `a` while the field holds `ab`.
      await echo(page)
      await expectShown(field, 'ab')

      // Typed after the late echo: it lands after `b`, with the caret where
      // the user left it.
      await page.keyboard.type('cd')
      await echoAll(page)

      await expectShown(field, 'abcd')
      expect(lastEventFor(events, 'label')?.value).toBe('abcd')
    })
  }

  test('takes a value the field never held', async ({ page }) => {
    await open(
      page,
      form([{ label: 'Label', name: 'label', type: 'input/text' }])
    )
    const input = page.locator('input[name="label"]')

    await input.click()
    await page.keyboard.type('ab')

    // Written while the host still holds both echoes back: a value of its
    // own, not one of them.
    await write(page, { label: 'zz' })
    await expect(input).toHaveValue('zz')

    // The host then records the reports it held back, and ends on `ab`: the
    // field follows it, since the write started the count again.
    await echoAll(page)
    await expect(input).toHaveValue('ab')
  })

  test('reads an undo sent before the host caught up as a late echo', async ({
    page,
  }) => {
    await open(
      page,
      form([{ label: 'Label', name: 'label', type: 'input/text' }])
    )
    const input = page.locator('input[name="label"]')

    await input.click()
    await page.keyboard.type('abc')

    // `ab` is a report the host has not handed back, older than the latest:
    // the documented limit of telling an echo from an undo by order.
    await write(page, { label: 'ab' })
    await expect(input).toHaveValue('abc')
  })

  test('takes an undo to a value the field held, once the host caught up', async ({
    page,
  }) => {
    await open(
      page,
      form([{ label: 'Label', name: 'label', type: 'input/text' }])
    )
    const input = page.locator('input[name="label"]')

    await input.click()
    await page.keyboard.type('abc')
    await echoAll(page)
    await expect(input).toHaveValue('abc')

    await write(page, { label: 'ab' })
    await expect(input).toHaveValue('ab')

    // And typing goes on from the value the host put back.
    await caretToEnd(input)
    await page.keyboard.type('x')
    await echoAll(page)
    await expect(input).toHaveValue('abx')
  })

  test('keeps a defaultValue and puts it back on a reset', async ({ page }) => {
    await open(
      page,
      form([
        {
          defaultValue: 'x',
          label: 'Label',
          name: 'label',
          type: 'input/text',
        },
      ])
    )
    const input = page.locator('input[name="label"]')
    await expect(input).toHaveValue('x')

    await caretToEnd(input)
    await page.keyboard.type('yz')
    await echo(page)
    await expect(input).toHaveValue('xyz')
    await echoAll(page)
    await expect(input).toHaveValue('xyz')

    await page.getByRole('button', { name: 'Reset values' }).click()
    await expect(input).toHaveValue('x')
  })

  for (const nested of [false, true]) {
    test(`keeps every letter of a list row${nested ? ' in a nested host' : ''}`, async ({
      page,
    }) => {
      const events = captureValueChanges(page)
      await open(
        page,
        form(
          [
            {
              fields: [
                { label: 'Key', name: 'key', type: 'input/text' },
                { label: 'Value', name: 'value', type: 'input/text' },
              ],
              label: 'Items',
              name: 'items',
              type: 'list',
            },
          ],
          { nested }
        )
      )
      const key = page.locator('input[name="items.0.key"]')
      const value = page.locator('input[name="items.0.value"]')

      await key.click()
      await page.keyboard.type('ab')
      await echo(page)
      await expect(key).toHaveValue('ab')
      await page.keyboard.type('c')

      await value.click()
      await page.keyboard.type('xy')
      await echo(page)
      await expect(value).toHaveValue('xy')
      await page.keyboard.type('z')
      await echoAll(page)

      await expect(key).toHaveValue('abc')
      await expect(value).toHaveValue('xyz')
      expect(lastEventFor(events, 'items.0.key')?.value).toBe('abc')
      expect(lastEventFor(events, 'items.0.value')?.value).toBe('xyz')
    })
  }

  test('runs a value change event on the whole text', async ({ page }) => {
    await open(
      page,
      form([
        {
          event: {
            change: [{ action: 'value', value: { copy: '{value}' } }],
          },
          label: 'Label',
          name: 'label',
          type: 'input/text',
        },
        { label: 'Copy', name: 'copy', type: 'input/text' },
      ])
    )
    const input = page.locator('input[name="label"]')

    await input.click()
    await page.keyboard.type('ab')
    await echo(page)
    await page.keyboard.type('c')

    await expect(page.locator('input[name="copy"]')).toHaveValue('abc')
    await echoAll(page)
    await expect(input).toHaveValue('abc')
    await expect(page.locator('input[name="copy"]')).toHaveValue('abc')
  })

  test('keeps what a state rule decided, and takes it back on a host change', async ({
    page,
  }) => {
    await open(
      page,
      form([
        {
          event: {
            change: [
              {
                action: 'state',
                state: { hidden: false },
                target: 'extra',
                when: 'go',
              },
            ],
          },
          label: 'Label',
          name: 'label',
          type: 'input/text',
        },
        { hidden: true, label: 'Extra', name: 'extra', type: 'input/text' },
      ])
    )
    const input = page.locator('input[name="label"]')
    const extra = page.locator('input[name="extra"]')

    await input.click()
    await page.keyboard.type('go')
    await expect(extra).toBeVisible()

    // The echo of `g` is not the host saying `g`.
    await echo(page)
    await expect(input).toHaveValue('go')
    await expect(extra).toBeVisible()
    await echoAll(page)
    await expect(extra).toBeVisible()

    // The host saying something else is, and the rule goes with it.
    await write(page, { label: 'no' })
    await expect(input).toHaveValue('no')
    await expect(extra).toBeHidden()
  })

  // A host that keeps the rows as an array and puts an earlier one back -- an
  // undo -- is the host changing its mind about how many rows there are, the
  // way a field takes an undo to a value it held.
  const ROWS = {
    advanced: { length: { min: 0 } },
    fields: [{ label: 'Key', name: 'key', type: 'input/text' }],
    label: 'Items',
    name: 'items',
    type: 'list',
  }
  const AFTER = { label: 'After', name: 'after', type: 'input/text' }
  const SHAPED = { declared: true, nested: true }

  function rowKeys(page: Page) {
    return page.locator('input[name^="items."][name$=".key"]')
  }

  async function addRow(page: Page, key: string) {
    await page.getByRole('button', { name: 'Add item' }).click()
    const added = rowKeys(page).last()
    await added.click()
    await page.keyboard.type(key)
    await expect(added).toHaveValue(key)
  }

  test('takes the rows away when the host puts back fewer', async ({
    page,
  }) => {
    const events = captureValueChanges(page)
    await open(page, form([ROWS, AFTER], SHAPED))

    await addRow(page, 'a')
    await addRow(page, 'b')
    await echoAll(page)

    // Taking the host's rows is not a change to tell the host about. A later
    // report shows every earlier one has been heard.
    const heard = events.length
    await write(page, { items: [{ key: 'a' }] })
    await expect(rowKeys(page)).toHaveCount(1)
    await expect(rowKeys(page)).toHaveValue('a')

    await page.locator('input[name="after"]').click()
    await page.keyboard.type('x')
    await expect
      .poll(() => events.slice(heard).some((event) => event.name === 'after'))
      .toBe(true)
    expect(
      events.slice(heard).filter((event) => event.name.startsWith('items'))
    ).toEqual([])
  })

  test('brings a removed row back when the host puts it back', async ({
    page,
  }) => {
    await open(page, form([ROWS], SHAPED))

    await addRow(page, 'a')
    await addRow(page, 'b')
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await echoAll(page)

    await write(page, { items: [{ key: 'a' }, { key: 'b' }] })
    await expect(rowKeys(page)).toHaveCount(2)
    await expect(rowKeys(page).nth(0)).toHaveValue('a')
    await expect(rowKeys(page).nth(1)).toHaveValue('b')
  })

  test('keeps the rows just added when the host catches up with an older count', async ({
    page,
  }) => {
    await open(page, form([ROWS], SHAPED))
    const add = page.getByRole('button', { name: 'Add item' })

    await add.click()
    await add.click()
    await expect(rowKeys(page)).toHaveCount(2)

    // The host hands back the first row while the list already shows two.
    await echo(page)
    await expect(rowKeys(page)).toHaveCount(2)

    await echoAll(page)
    await expect(rowKeys(page)).toHaveCount(2)
  })

  test('adds after the rows the host kept once it took some away', async ({
    page,
  }) => {
    const events = captureValueChanges(page)
    await open(page, form([ROWS], SHAPED))

    await addRow(page, 'a')
    await addRow(page, 'b')
    await addRow(page, 'c')
    await echoAll(page)

    await write(page, { items: [{ key: 'a' }] })
    await addRow(page, 'z')
    await echoAll(page)

    await expect(rowKeys(page)).toHaveCount(2)
    expect(lastEventFor(events, 'items')?.value).toEqual([
      { key: 'a' },
      { key: undefined },
    ])
    expect(lastEventFor(events, 'items.1.key')?.value).toBe('z')
  })

  test('keeps the rows of a list in a row that moved up before the host answers', async ({
    page,
  }) => {
    await open(
      page,
      JSON.stringify({
        host: { holdEcho: true, ...SHAPED },
        sections: [
          {
            fields: [
              {
                fields: [
                  { label: 'Title', name: 'title', type: 'input/text' },
                  { ...ROWS, label: 'Parts', name: 'parts' },
                ],
                label: 'Groups',
                name: 'groups',
                type: 'list',
              },
              MARKER,
            ],
          },
        ],
        value: {
          groups: [
            { parts: [{ key: 'a1' }], title: 'A' },
            { parts: [{ key: 'b1' }, { key: 'b2' }], title: 'B' },
          ],
        },
      })
    )
    const parts = page.locator('input[name^="groups.0.parts."]')
    await expect(parts).toHaveCount(1)

    // B moves up while the host still holds A's one part where B now is: that
    // is the host not having answered yet, not the host taking a part away.
    await page.getByRole('button', { name: 'Remove Groups item 1' }).click()
    await expect(page.locator('input[name$=".title"]')).toHaveCount(1)
    await write(page, {})
    await expect(parts).toHaveCount(2)

    await echoAll(page)
    await expect(parts).toHaveCount(2)
  })
})
