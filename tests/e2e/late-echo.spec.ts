import { expect, test, type Locator, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { swap } from './support/render-counters'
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

// Every report still held back, one at a time, with a `check` after each.
async function echoAll(page: Page, check?: () => Promise<void>) {
  let left = 1
  while (left > 0) {
    left = await echo(page)
    await check?.()
  }
}

// The same for every report held back, handed at once.
async function echoTogether(page: Page) {
  const marker = `t${++releases}`
  await page.evaluate((marker) => {
    const host = window as Host
    while ((host.__lunaEcho?.() ?? 0) > 0) {
      // One update for all of them: the page draws once this is over.
    }
    host.__lunaWrite?.({ marker })
  }, marker)
  await expect(page.locator('input[name="marker"]')).toHaveValue(marker)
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

  // Emptying a field is a report like any other, and the host hands it back the
  // way it stores it: the empty text, `null`, no key at all, or a key with
  // nothing in it, through `withDeclaredFields`. None of them asks for the
  // default, and none takes away what was typed since.
  for (const [stored, host] of [
    ['an empty text', {}],
    ['null', { blank: 'null' }],
    ['no key', { blank: 'missing' }],
    ['a key with nothing', { blank: 'missing', declared: true }],
  ] as const) {
    test(`leaves a field with a default empty when the host stores the clear as ${stored}`, async ({
      page,
    }) => {
      await open(
        page,
        form(
          [
            {
              defaultValue: 'x',
              label: 'Label',
              name: 'label',
              type: 'input/text',
            },
          ],
          host
        )
      )
      const input = page.locator('input[name="label"]')
      await input.fill('Ana')
      await echoAll(page)
      await input.fill('')
      await echoAll(page)
      await expect(input).toHaveValue('')

      // Typing goes on, and the field can be emptied again.
      await input.fill('Bob')
      await echoAll(page)
      await input.fill('')
      await echoAll(page)
      await expect(input).toHaveValue('')
    })

    test(`keeps what was typed after a clear the host hands back late as ${stored}`, async ({
      page,
    }) => {
      await open(
        page,
        form(
          [
            {
              defaultValue: 'x',
              label: 'With a default',
              name: 'filled',
              type: 'input/text',
            },
            { label: 'Without one', name: 'plain', type: 'input/text' },
          ],
          host
        )
      )

      for (const name of ['filled', 'plain']) {
        const input = page.locator(`input[name="${name}"]`)
        await input.fill('Ana')
        await echoAll(page)
        await input.fill('')
        await input.fill('Bob')

        // The host says the field is empty while it holds `Bob`.
        await echo(page)
        await expect(input).toHaveValue('Bob')

        // Once it has caught up, what it puts in is its own again.
        await echoAll(page)
        await write(page, { [name]: 'Ana' })
        await expect(input).toHaveValue('Ana')
      }
    })
  }

  test('leaves chips with a default unpicked when the host stores no key for them', async ({
    page,
  }) => {
    const days = {
      label: 'Days',
      source: [{ label: 'Monday', value: 'mon' }],
      type: 'chips',
    }
    await open(
      page,
      form(
        [
          { ...days, defaultValue: ['mon'], name: 'days' },
          { ...days, name: 'twin' },
        ],
        { blank: 'missing' }
      )
    )
    // Unpicked, picked and unpicked again, so the host has a key to let go of.
    const monday = page.getByRole('button', { name: 'Monday' }).first()
    for (let click = 0; click < 3; click++) {
      await monday.click()
      await echoAll(page)
    }

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    const sent = JSON.parse(
      (await page.locator('pre code').textContent()) ?? ''
    )
    expect(sent.days).toEqual(sent.twin)
  })

  // The definition can be built again while the host still owes its answers.
  // That is none of them, and the field goes on waiting.
  test('passes over a late echo after the definition was rebuilt', async ({
    page,
  }) => {
    const days = (label: string) =>
      form([
        {
          defaultValue: ['mon'],
          label,
          name: 'days',
          source: [{ label: 'Monday', value: 'mon' }],
          type: 'chips',
        },
      ])
    await open(page, days('Before'))
    const monday = page.getByRole('button', { name: 'Monday' })
    await monday.click()
    await monday.click()

    await swap(page, JSON.parse(days('After')))
    await expect(page.getByText('After')).toBeVisible()

    // The host says nothing is picked, as it was between the two clicks.
    await echo(page)
    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.locator('pre code')).toContainText('"mon"')
  })

  // What brings the default back is the host taking away the blank it stored.
  for (const [stored, blank] of [
    ['an empty text', undefined],
    ['null', 'null'],
  ] as const) {
    test(`puts a defaultValue back on a reset after the host stored the clear as ${stored}`, async ({
      page,
    }) => {
      await open(
        page,
        form(
          [
            {
              defaultValue: 'x',
              label: 'Label',
              name: 'label',
              type: 'input/text',
            },
          ],
          { blank }
        )
      )
      const input = page.locator('input[name="label"]')
      await expect(input).toHaveValue('x')

      await input.fill('')
      await echoAll(page)
      await expect(input).toHaveValue('')

      await page.getByRole('button', { name: 'Reset values' }).click()
      await expect(input).toHaveValue('x')
    })
  }

  // As a page that shows what its server handed back once the record was saved.
  test('leaves a field with a default empty when the host stores the clear another way', async ({
    page,
  }) => {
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
    await input.fill('')
    await echoAll(page)

    await write(page, { label: null })
    await expect(input).toHaveValue('')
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

  // A field somebody emptied is empty already, however the host stores that, so
  // its answer takes nothing back from what a rule shows for an empty field.
  test('keeps what a state rule shows for an empty field when the host stores the clear as null', async ({
    page,
  }) => {
    const reveal = {
      action: 'state',
      state: { hidden: false },
      target: 'extra',
      when: { operator: 'empty' },
    }
    await open(
      page,
      form(
        [
          {
            event: { change: [reveal] },
            label: 'Label',
            name: 'label',
            type: 'input/text',
          },
          { hidden: true, label: 'Extra', name: 'extra', type: 'input/text' },
        ],
        { blank: 'null' }
      )
    )
    const input = page.locator('input[name="label"]')
    const extra = page.locator('input[name="extra"]')
    await input.fill('Ana')
    await echoAll(page)
    await input.fill('')
    await expect(extra).toBeVisible()
    await echoAll(page)

    // Written in once the host has answered: hidden by then, it would be gone.
    await extra.fill('why')
    await echoAll(page)
    await expect(extra).toHaveValue('why')

    // Nor when the host stores it another way later, as one that saves may.
    await write(page, { label: undefined })
    await write(page, {})
    await expect(extra).toHaveValue('why')
  })

  // A field off the screen hears none of the host's answers, so what it said
  // before does not tell them apart once it is back.
  test('takes what the host put back while the field was hidden', async ({
    page,
  }) => {
    const hide = {
      action: 'state',
      state: { hidden: true },
      target: 'label',
      when: 'hide',
    }
    await open(
      page,
      form([
        {
          event: { change: [hide] },
          label: 'Mode',
          name: 'mode',
          type: 'input/text',
        },
        { label: 'Label', name: 'label', type: 'input/text' },
      ])
    )
    const mode = page.locator('input[name="mode"]')
    const input = page.locator('input[name="label"]')
    await input.fill('a')
    await input.fill('ab')
    await mode.fill('hide')
    await expect(input).toBeHidden()
    await echoAll(page)

    await write(page, { label: 'a' })
    await mode.fill('show')
    await expect(input).toHaveValue('a')
  })

  // Shown again with the host where it was, a field that kept its value is still
  // waiting for the answers.
  test('keeps what was typed in a field shown again before the host answers', async ({
    page,
  }) => {
    const hide = {
      action: 'state',
      state: { hidden: true },
      target: 'label',
      when: 'hide',
    }
    await open(
      page,
      form([
        {
          event: { change: [hide] },
          label: 'Mode',
          name: 'mode',
          type: 'input/text',
        },
        {
          advanced: { keepValue: true },
          label: 'Label',
          name: 'label',
          type: 'input/text',
        },
      ])
    )
    const mode = page.locator('input[name="mode"]')
    const input = page.locator('input[name="label"]')
    await input.fill('a')
    await input.fill('ab')
    await mode.fill('hide')
    await expect(input).toBeHidden()
    await mode.fill('show')
    await expect(input).toBeVisible()

    await echoAll(page, () => expect(input).toHaveValue('ab'))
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

  // The host puts back every row, and the ones that did not change are the
  // same rows: a field emptied in one of them is no field to fill.
  test('leaves empty what was emptied in a row when the host puts back another', async ({
    page,
  }) => {
    const fields = [{ ...ROWS.fields[0], defaultValue: 'x' }]
    await open(page, form([{ ...ROWS, fields }], SHAPED))
    const add = page.getByRole('button', { name: 'Add item' })
    await add.click()
    await add.click()
    await echoAll(page)
    await rowKeys(page).nth(0).fill('')
    await page.getByRole('button', { name: 'Remove Items item 2' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await echoAll(page)

    await write(page, { items: [{ key: '' }, { key: 'b' }] })
    await expect(rowKeys(page)).toHaveCount(2)
    await expect(rowKeys(page).nth(0)).toHaveValue('')
    await expect(rowKeys(page).nth(1)).toHaveValue('b')
  })

  // A row that moves up reads the host under another name, and passes over the
  // row the host still holds there. What the host writes after that is its own.
  test('takes a value the host writes in a row that moved up beside equal ones', async ({
    page,
  }) => {
    await open(page, form([ROWS], SHAPED))
    for (const key of ['same', 'same', 'same']) {
      await addRow(page, key)
    }
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(2)
    await echoAll(page)

    await write(page, { items: [{ key: 'other' }, { key: 'same' }] })
    await expect(rowKeys(page).nth(0)).toHaveValue('other')
    await expect(rowKeys(page).nth(1)).toHaveValue('same')
  })

  // A host that writes its `value` inline hands a new record on every render,
  // with the rows it always had.
  test('goes on with its rows when the host hands again the ones it had', async ({
    page,
  }) => {
    await open(page, form([ROWS], SHAPED))
    const items = [{ key: 'a' }, { key: 'b' }]
    await write(page, { items })
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(rowKeys(page)).toHaveCount(2)

    await write(page, { items: structuredClone(items) })
    await expect(rowKeys(page).nth(0)).toHaveValue('b')
    await expect(rowKeys(page).nth(1)).toHaveValue('')
  })

  // The same host after more changes than a list keeps waiting for an answer.
  test('goes on with its rows after more changes than it remembers', async ({
    page,
  }) => {
    await open(page, form([ROWS], SHAPED))
    const items = [{ key: 'a' }, { key: 'b' }]
    await write(page, { items })
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    for (let added = 0; added < 33; added++) {
      await page.getByRole('button', { name: 'Add item' }).click()
      await page.getByRole('button', { name: 'Remove Items item 2' }).click()
    }

    await write(page, { items: structuredClone(items) })
    await expect(rowKeys(page)).toHaveCount(1)
    await expect(rowKeys(page)).toHaveValue('b')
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

  // What the list says of its rows it says of every field in them, and the host
  // hands that back as late as anything else: blank, in a row just added.
  for (const [title, host] of [
    ['a record of names', {}],
    ['rows with null for a blank', { blank: 'null', nested: true }],
    ['rows with no key for a blank', { blank: 'missing', nested: true }],
    ['rows with every field named', { ...SHAPED, blank: 'missing' }],
  ] as const) {
    test(`keeps what was typed in a row just added when the host answers, ${title}`, async ({
      page,
    }) => {
      const fields = [{ ...ROWS.fields[0], defaultValue: 'x' }]
      await open(page, form([{ ...ROWS, fields }], host))
      await page.getByRole('button', { name: 'Add item' }).click()
      await rowKeys(page).fill('a')

      await echo(page)
      await expect(rowKeys(page)).toHaveValue('a')
      await echoAll(page)
      await expect(rowKeys(page)).toHaveValue('a')
    })
  }

  // A list shows blank rows the host has not got, and one that keeps lists whole
  // makes them once it is told of a field in them, with those above it. That is
  // no word on how many rows there are by now.
  for (const min of [1, 3]) {
    test(`keeps what was typed in a row added to ${min} the host had none of`, async ({
      page,
    }) => {
      const list = { ...ROWS, advanced: { length: { min } } }
      await open(page, form([list], { nested: true }))
      const last = rowKeys(page).nth(min - 1)
      await last.pressSequentially('ab')
      await addRow(page, 'c')

      await echoAll(page, async () => {
        await expect(rowKeys(page)).toHaveCount(min + 1)
        await expect(last).toHaveValue('ab')
        await expect(rowKeys(page).last()).toHaveValue('c')
      })
    })
  }

  // Nor does it say, by naming the rest of the row, that nothing was typed there.
  test('keeps what was typed in a second field of a row the host had none of', async ({
    page,
  }) => {
    const note = { label: 'Note', name: 'note', type: 'input/text' }
    const list = { ...ROWS, advanced: {}, fields: [...ROWS.fields, note] }
    await open(page, form([list], SHAPED))
    const second = page.locator('input[name="items.0.note"]')
    await rowKeys(page).fill('a')
    await second.fill('b')

    await echoAll(page, () => expect(second).toHaveValue('b'))
    await expect(rowKeys(page)).toHaveValue('a')
  })

  // Once it has answered for a row and what was typed in it, the list is its own.
  test('takes the rows away when a host that caught up at once has none', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await addRow(page, 'c')
    await echoTogether(page)

    await write(page, { items: [] })

    await expect(rowKeys(page)).toHaveCount(0)
  })

  // One told of the third row alone has the two above it with nothing in them:
  // three rows, and as many once it is told of the second.
  test('keeps a row added while the host fills in one it had nothing in', async ({
    page,
  }) => {
    const list = { ...ROWS, advanced: { length: { min: 3 } } }
    await open(page, form([list], { nested: true }))
    await rowKeys(page).nth(2).fill('a')
    await echoAll(page)
    await rowKeys(page).nth(1).fill('b')
    await addRow(page, 'c')

    await echoAll(page, async () => {
      await expect(rowKeys(page)).toHaveCount(4)
      await expect(rowKeys(page).last()).toHaveValue('c')
    })
  })

  // One that keeps every name apart may have a field and no row for it.
  test('keeps what was typed in a field the host has without its row', async ({
    page,
  }) => {
    const list = { ...ROWS, advanced: { length: { min: 1 } } }
    await open(page, form([list]))
    await write(page, { 'items.0.key': 'a' })
    await expect(rowKeys(page)).toHaveValue('a')
    await rowKeys(page).fill('b')
    await rowKeys(page).fill('bc')
    await write(page, {})

    await echoAll(page, () => expect(rowKeys(page)).toHaveValue('bc'))
  })

  // Rows come and go while it is still at the first ones, some of them made by
  // itself. What it hands is read from where it is by then.
  test('keeps what was typed again after rows were added and removed', async ({
    page,
  }) => {
    const list = { ...ROWS, advanced: { length: { min: 2 } } }
    await open(page, form([list], { nested: true }))
    await rowKeys(page).nth(1).fill('b')
    await rowKeys(page).nth(0).fill('a')
    await addRow(page, 'c')
    await page.getByRole('button', { name: 'Remove Items item 3' }).click()
    await addRow(page, 'd')
    await echo(page)
    await addRow(page, 'e')
    await echo(page)
    await rowKeys(page).first().fill('z')

    await echoAll(page, () => expect(rowKeys(page).first()).toHaveValue('z'))
    await expect(rowKeys(page)).toHaveCount(4)
  })

  // It has nothing to catch up with, and builds its record anew each time it
  // renders the form, with nothing new in it.
  test('keeps what was typed when a host that hears of no change hands what it had', async ({
    page,
  }) => {
    const items = [{ key: 'a' }]
    await open(page, form([ROWS], { listens: false }))
    await write(page, { items })
    await expect(rowKeys(page)).toHaveValue('a')
    await rowKeys(page).fill('b')
    await addRow(page, 'c')

    await write(page, { items })

    await expect(rowKeys(page)).toHaveCount(2)
    await expect(rowKeys(page).first()).toHaveValue('b')
    await expect(rowKeys(page).last()).toHaveValue('c')
  })

  // Nor is what somebody typed on the way a late answer when it hands it.
  test('takes what a host that hears of no change hands, typed before or not', async ({
    page,
  }) => {
    const label = page.locator('input[name="label"]')
    const field = { label: 'Label', name: 'label', type: 'input/text' }
    await open(page, form([field], { listens: false }))
    await label.fill('ab')
    await label.fill('abc')

    await write(page, { label: 'ab' })

    await expect(label).toHaveValue('ab')
  })

  // The page of a form nobody has sent yet may hold nothing of it, and still
  // have a button of its own to clear it.
  test('empties a field a host that hears of no change names with nothing in it', async ({
    page,
  }) => {
    const label = page.locator('input[name="label"]')
    const field = { label: 'Label', name: 'label', type: 'input/text' }
    await open(page, form([field], { listens: false }))
    await label.fill('ab')
    await expect(label).toHaveValue('ab')

    await write(page, { label: undefined })

    await expect(label).toHaveValue('')
  })

  test('keeps what was typed in a field the host left out when it answers a row added before', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{}] })
    await expect(rowKeys(page)).toHaveCount(1)
    await page.getByRole('button', { name: 'Add item' }).click()
    await rowKeys(page).nth(0).fill('a')

    // The list names every field of its rows, this one with nothing in it.
    await echo(page)
    await expect(rowKeys(page).nth(0)).toHaveValue('a')
  })

  // One row removed and one added leave as many as there were, so how many the
  // host hands does not say which rows they are.
  test('starts blank a row added after a removal when the host answers what was typed before', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{ key: 'a' }, { key: 'b' }, { key: 'c' }] })
    await expect(rowKeys(page)).toHaveCount(3)
    await rowKeys(page).nth(0).fill('z')
    await page.getByRole('button', { name: 'Remove Items item 3' }).click()
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(rowKeys(page)).toHaveCount(3)

    await echo(page)
    await expect(rowKeys(page).nth(2)).toHaveValue('')
    await echoAll(page)
    await expect(rowKeys(page)).toHaveCount(3)
    await expect(rowKeys(page).nth(2)).toHaveValue('')
  })

  test('keeps out of a row just added what was typed in the one removed before', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{ key: 'a' }] })
    await expect(rowKeys(page)).toHaveCount(1)
    const add = page.getByRole('button', { name: 'Add item' })
    await add.click()
    await rowKeys(page).nth(1).fill('x')
    await rowKeys(page).nth(1).fill('xy')
    await page.getByRole('button', { name: 'Remove Items item 2' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await add.click()

    // The row that was added and removed, then `x` and `xy` in it.
    for (let handed = 0; handed < 3; handed++) {
      await echo(page)
      await expect(rowKeys(page).nth(1)).toHaveValue('')
    }
    await echoAll(page)
    await expect(rowKeys(page)).toHaveCount(2)
    await expect(rowKeys(page).nth(1)).toHaveValue('')
  })

  // The host says that the last name holds nothing before it says how many rows
  // are left, and by then the name is of the row added.
  test('goes on with its rows while the host answers one removed and one added', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{ key: 'a' }, { key: 'b' }] })
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await page.getByRole('button', { name: 'Add item' }).click()
    await rowKeys(page).nth(1).fill('c')

    await echoAll(page, async () => {
      await expect(rowKeys(page).nth(0)).toHaveValue('b')
      await expect(rowKeys(page).nth(1)).toHaveValue('c')
    })
  })

  // A list a rule takes starts over, and only that one: any other is still
  // waiting for its answers.
  test('goes on with its rows while a rule takes another list and the host answers', async ({
    page,
  }) => {
    const hide = {
      action: 'state',
      state: { hidden: true },
      target: 'others',
      when: true,
    }
    const without = {
      event: { change: [hide] },
      label: 'Without others',
      name: 'without',
      type: 'checkbox',
    }
    const others = { ...ROWS, label: 'Others', name: 'others' }
    await open(page, form([without, ROWS, others], { nested: true }))
    await write(page, {
      items: [{ key: 'a' }, { key: 'b' }],
      others: [{ key: 'x' }],
    })
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)

    await page.getByRole('checkbox', { name: 'Without others' }).click()
    await expect(page.locator('input[name="others.0.key"]')).toHaveCount(0)

    await echoAll(page, async () => {
      await expect(rowKeys(page)).toHaveCount(1)
      await expect(rowKeys(page)).toHaveValue('b')
    })
  })

  // A rule gives a row its date the way the field writes one, and the field
  // holds it as a day.
  test('keeps the date a rule gave a row while the host answers the one before', async ({
    page,
  }) => {
    const birth = {
      event: {
        change: [{ action: 'value', value: { items: [{ born: '{value}' }] } }],
      },
      label: 'Birth',
      name: 'birth',
      type: 'input/text',
    }
    const date = {
      advanced: { format: 'dd/MM/yyyy' },
      label: 'Born',
      name: 'born',
      type: 'input/date',
    }
    await open(
      page,
      form([birth, { ...ROWS, fields: [date] }], { nested: true })
    )
    const day = page.locator('input[name="items.0.born"]')
    await page.locator('input[name="birth"]').fill('15/06/2024')
    await expect(day).toHaveValue('15/06/2024')
    await page.locator('input[name="birth"]').fill('20/06/2024')
    await expect(day).toHaveValue('20/06/2024')

    await echoAll(page, () => expect(day).toHaveValue('20/06/2024'))
  })

  // What the rows hold goes on changing once the list has reported them, and the
  // host hands them back with that too.
  test('keeps what was typed after a row was added and removed when the host answers', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{}] })
    await expect(rowKeys(page)).toHaveCount(1)
    await rowKeys(page).fill('a')
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 2' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await rowKeys(page).fill('b')

    await echoAll(page, () => expect(rowKeys(page)).toHaveValue('b'))
  })

  // The list says what a row that moves up holds twice, in the rows and by the
  // name of each field, and a host with no key for a blank answers in two ways.
  test('keeps every letter typed in a row that moved up when the host answers the removal', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{ key: 'a' }, {}] })
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await rowKeys(page).fill('b')
    await rowKeys(page).fill('bc')

    await echoAll(page, () => expect(rowKeys(page)).toHaveValue('bc'))
  })

  // The rows from before the removal and the ones after the addition are alike
  // for all the host has said, so it may not have the second one yet.
  test('keeps what was typed over a default in a row the host may not have yet', async ({
    page,
  }) => {
    const fields = [{ ...ROWS.fields[0], defaultValue: 'x' }]
    await open(page, form([{ ...ROWS, fields }], { nested: true }))
    await write(page, { items: [{}, {}] })
    await expect(rowKeys(page)).toHaveCount(2)
    const add = page.getByRole('button', { name: 'Add item' })
    await add.click()
    await expect(rowKeys(page)).toHaveCount(3)
    await echoAll(page)
    await rowKeys(page).nth(0).fill('a')
    await page.getByRole('button', { name: 'Remove Items item 2' }).click()
    await expect(rowKeys(page)).toHaveCount(2)
    await add.click()
    await expect(rowKeys(page)).toHaveCount(3)
    await rowKeys(page).nth(1).fill('b')

    await echoAll(page, () => expect(rowKeys(page).nth(1)).toHaveValue('b'))
  })

  // An answer that leaves a field as it was is one the field never hears of. The
  // same value handed once the field holds another is not that answer any more:
  // it is the host refusing the change. Before the list is answered, it is.
  const PICKS = {
    ...ROWS,
    fields: [
      {
        label: 'Days',
        name: 'days',
        source: [
          { label: 'Monday', value: 'mon' },
          { label: 'Tuesday', value: 'tue' },
        ],
        type: 'chips',
      },
    ],
  }
  const PICKED = [{ days: ['mon'] }]
  const isPicked = /bg-violet-600/

  test('takes back a pick the host refuses in a list a row was added to', async ({
    page,
  }) => {
    await open(page, form([PICKS], { nested: true }))
    await write(page, { items: PICKED })
    const tuesday = page.getByRole('button', { name: 'Tuesday' })
    await expect(tuesday).toHaveCount(1)
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(tuesday).toHaveCount(2)
    await echoAll(page)
    await tuesday.first().click()
    await expect(tuesday.first()).toHaveClass(isPicked)

    await write(page, { items: [...PICKED, {}] })
    await expect(tuesday.first()).not.toHaveClass(isPicked)
  })

  test('keeps a pick made before the host answers a row added', async ({
    page,
  }) => {
    await open(page, form([PICKS], { nested: true }))
    await write(page, { items: PICKED })
    const tuesday = page.getByRole('button', { name: 'Tuesday' })
    await expect(tuesday).toHaveCount(1)
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(tuesday).toHaveCount(2)
    await tuesday.first().click()
    await expect(tuesday.first()).toHaveClass(isPicked)

    // The rows as the list reported them, copied, which is all the host has
    // heard of so far.
    await write(page, { items: [...PICKED, {}] })
    await expect(tuesday.first()).toHaveClass(isPicked)
  })

  test('takes back what a rule wrote in a row just added when the host refuses it', async ({
    page,
  }) => {
    const copy = { action: 'value', value: { 'items/copy': '{value}' } }
    const fields = [
      { ...ROWS.fields[0], event: { change: [copy] } },
      { label: 'Copy', name: 'copy', type: 'input/text' },
    ]
    await open(page, form([{ ...ROWS, fields }], { nested: true }))
    const add = page.getByRole('button', { name: 'Add item' })
    await add.click()
    await add.click()
    // Both rows heard of, and stored without what they hold nothing in.
    await write(page, { items: [{}, {}] })
    const copied = page.locator('input[name="items.0.copy"]')
    await rowKeys(page).nth(0).fill('a')
    await expect(copied).toHaveValue('a')

    await write(page, { items: [{ copy: '', key: 'a' }, {}] })
    await expect(copied).toHaveValue('')
  })

  test('keeps rows alike apart once the host catches up with a removal and an addition', async ({
    page,
  }) => {
    await open(page, form([ROWS], { nested: true }))
    await write(page, { items: [{ key: '' }, { key: '' }] })
    await expect(rowKeys(page)).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(1)
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(rowKeys(page)).toHaveCount(2)
    await echoTogether(page)

    await rowKeys(page).nth(1).fill('a')
    await rowKeys(page).nth(1).fill('ab')
    await echo(page)
    await expect(rowKeys(page).nth(0)).toHaveValue('')
    await echoAll(page)
    await expect(rowKeys(page).nth(0)).toHaveValue('')
    await expect(rowKeys(page).nth(1)).toHaveValue('ab')

    // The host has caught up, so what it writes is its own.
    await write(page, { items: [{ key: 'h' }, { key: 'ab' }] })
    await expect(rowKeys(page).nth(0)).toHaveValue('h')
  })

  test('brings the only row back when the host keeps no key for an empty list', async ({
    page,
  }) => {
    await open(page, form([ROWS], { blank: 'missing', nested: true }))
    await write(page, { items: [{ key: 'a' }] })
    await expect(rowKeys(page)).toHaveCount(1)
    await page.getByRole('button', { name: 'Remove Items item 1' }).click()
    await expect(rowKeys(page)).toHaveCount(0)
    await echoAll(page)

    await write(page, { items: [{ key: 'a' }] })
    await expect(rowKeys(page)).toHaveValue('a')
  })

  // An undo and what the host makes of it, one after the other. The list takes
  // the rows of the first some tasks before it has them on screen, and how many
  // depends on the browser, so the second is tried after each.
  test('takes what the host writes in a row it has only just put back', async ({
    page,
  }) => {
    await open(page, form([ROWS], SHAPED))
    for (const tasks of [1, 2, 3, 4]) {
      await write(page, { items: [{ key: 'a' }] })
      await expect(rowKeys(page)).toHaveCount(1)

      const last = `b${tasks}`
      await page.evaluate(
        async ({ last, tasks }) => {
          const put = (key: string) =>
            (window as Host).__lunaWrite?.({ items: [{ key: 'a' }, { key }] })
          put('b')
          for (let passed = 0; passed < tasks; passed++) {
            await new Promise((resolve) => {
              const { port1, port2 } = new MessageChannel()
              port1.onmessage = resolve
              port2.postMessage(null)
            })
          }
          put(last)
        },
        { last, tasks }
      )
      await expect(rowKeys(page).nth(1)).toHaveValue(last)
    }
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

  // Two groups with a list of parts in each: A with one, and B with two.
  function groups(host: Record<string, unknown>) {
    return JSON.stringify({
      host: { holdEcho: true, ...host },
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
  }

  test('keeps the rows of a list in a row that moved up before the host answers', async ({
    page,
  }) => {
    await open(page, groups(SHAPED))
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

  // A record of names has a list under its own once it adds a row, and hands
  // that back apart from the groups. Until then it still has A's parts there.
  test('keeps the rows of a list in a row that moved up while the host has the ones before', async ({
    page,
  }) => {
    await open(page, groups({}))
    const parts = page.locator('input[name^="groups.0.parts."]')
    const add = page.getByRole('button', { name: 'Add item' }).first()
    await add.click()
    await add.click()
    await expect(parts).toHaveCount(3)
    await echoAll(page)

    await page.getByRole('button', { name: 'Remove Groups item 1' }).click()
    await expect(page.locator('input[name$=".title"]')).toHaveCount(1)
    await echo(page)
    await expect(parts).toHaveCount(2)
    await echoAll(page)
    await expect(parts).toHaveCount(2)
    await expect(parts.nth(1)).toHaveValue('b2')
  })

  test('keeps what was typed in a list of a row that moved up when the host answers the row', async ({
    page,
  }) => {
    await open(page, groups({ nested: true }))
    const parts = page.locator('input[name^="groups.0.parts."]')
    await page.getByRole('button', { name: 'Remove Groups item 1' }).click()
    await expect(parts).toHaveCount(2)
    await parts.nth(1).fill('b2 and more')

    // The host hands B with the parts it had when A was removed.
    await echo(page)
    await expect(parts.nth(1)).toHaveValue('b2 and more')
    await echoAll(page)
    await expect(parts.nth(1)).toHaveValue('b2 and more')
  })

  // What the outer list says of its rows goes down to the lists inside them.
  test('keeps a pick in a list inside a row made before the host answers another row added', async ({
    page,
  }) => {
    const outer = {
      fields: [PICKS],
      label: 'Groups',
      name: 'groups',
      type: 'list',
    }
    await open(page, form([outer], { nested: true }))
    await write(page, { groups: [{ items: PICKED }] })
    const tuesday = page.getByRole('button', { name: 'Tuesday' }).first()
    await expect(tuesday).toBeVisible()
    await page.getByRole('button', { name: 'Add item' }).last().click()
    await expect(
      page.getByRole('button', { name: /^Remove Groups/ })
    ).toHaveCount(2)
    await tuesday.click()
    await expect(tuesday).toHaveClass(isPicked)

    await write(page, { groups: [{ items: PICKED }, {}] })
    await expect(tuesday).toHaveClass(isPicked)
  })

  test('keeps what is left of a list in a row that moved up when the host answers the row', async ({
    page,
  }) => {
    await open(page, groups({ nested: true }))
    const parts = page.locator('input[name^="groups.0.parts."]')
    await page.getByRole('button', { name: 'Remove Groups item 1' }).click()
    await expect(parts).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Parts item 1' }).click()
    await expect(parts).toHaveCount(1)

    // The host hands B with the two parts it had when A was removed.
    await echo(page)
    await expect(parts).toHaveValue('b2')
    await echoAll(page)
    await expect(parts).toHaveCount(1)
    await expect(parts).toHaveValue('b2')
  })

  test('keeps out of a group the part of the one removed above it when the host answers', async ({
    page,
  }) => {
    await open(page, groups({}))
    const titles = page.locator('input[name$=".title"]')
    const parts = page.locator('input[name^="groups.1.parts."]')
    const add = page.getByRole('button', { name: 'Add item' })
    const remove = page.getByRole('button', { name: 'Remove Groups item 2' })
    await add.last().click()
    await expect(titles).toHaveCount(3)
    await add.last().click()
    await expect(titles).toHaveCount(4)
    await remove.click()
    await expect(titles).toHaveCount(3)
    await echo(page)
    await add.nth(1).click()
    await expect(parts).toHaveCount(1)
    await remove.click()
    await expect(titles).toHaveCount(2)
    await add.last().click()
    await expect(titles).toHaveCount(3)

    await echoAll(page, () => expect(parts).toHaveCount(0))
  })

  // While the host can hold one group or another alike, it says nothing of the
  // parts in them.
  test('keeps a part out of its group once removed when the host answers groups alike', async ({
    page,
  }) => {
    await open(page, groups({ nested: true }))
    const blank = { parts: [{ key: '' }], title: '' }
    await write(page, { groups: [blank, blank] })
    const titles = page.locator('input[name$=".title"]')
    const parts = page.locator('input[name^="groups.0.parts."]')
    const add = page.getByRole('button', { name: 'Add item' })
    await expect(titles.first()).toHaveValue('')
    await add.last().click()
    await expect(titles).toHaveCount(3)
    await page.getByRole('button', { name: 'Remove Groups item 1' }).click()
    await expect(titles).toHaveCount(2)
    await add.last().click()
    await expect(titles).toHaveCount(3)
    await add.first().click()
    await expect(parts).toHaveCount(2)
    await page.getByRole('button', { name: 'Remove Parts item 2' }).click()
    await expect(parts).toHaveCount(1)
    await add.nth(1).click()

    await echoAll(page, () => expect(parts).toHaveCount(1))
  })
})
