import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { swap } from './support/render-counters'
import { captureValueChanges, lastEventFor } from './support/value-changes'

// A list on a controlled host, `/reactive`, which hands its record back through
// `value`. What the host hands is written here by code, `window.__lunaWrite`,
// so a test says exactly which rows arrive and when. `host.holdEcho` keeps back
// what the page itself would answer.
//
// Every write also carries `marker`, read by the form in the same commit as the
// rows: once it shows, the list has read what came with it.

type Host = Window & {
  __lunaWrite?: (values: Record<string, unknown>) => void
}

type Row = Record<string, unknown>

const MARKER = { label: 'Marker', name: 'marker', type: 'input/text' }
const LABEL = { label: 'Label', name: 'label', type: 'input/text' }
const SIZE = {
  defaultValue: 'M',
  label: 'Size',
  name: 'size',
  type: 'input/text',
}
const ID = { hidden: true, label: 'Id', name: 'id', type: 'input/text' }
const NAMED = { label: 'Named', name: 'constructor', type: 'input/text' }
const NOTES = {
  fields: [{ label: 'Note', name: 'note', type: 'input/text' }],
  label: 'Notes',
  name: 'notes',
  type: 'list',
}

function form(
  fields: readonly object[],
  items: readonly Row[],
  host: Record<string, unknown> = {},
  advanced: Record<string, unknown> = {}
) {
  return {
    host: { nested: true, ...host },
    sections: [
      {
        fields: [
          MARKER,
          {
            advanced: { length: { min: 0 }, ...advanced },
            fields,
            label: 'Items',
            name: 'items',
            type: 'list',
          },
        ],
      },
    ],
    value: { items },
  }
}

async function open(page: Page, definition: object) {
  await inject(page, JSON.stringify(definition))
  await page.goto('/reactive')
  await expect(page.locator('input[name="marker"]')).toBeVisible()
}

let writes = 0

// Writes as the host, by code, over what it holds, and waits until the form has
// read it: with no `items`, until it has read what the page answered.
async function write(page: Page, items?: readonly Row[]) {
  const marker = `w${++writes}`
  await page.evaluate((written) => (window as Host).__lunaWrite?.(written), {
    ...(items && { items }),
    marker,
  })
  await expect(page.locator('input[name="marker"]')).toHaveValue(marker)
}

function field(page: Page, name: string) {
  return page.locator(`form input[name="${name}"]`)
}

function removeRow(page: Page, position: number) {
  return page
    .getByRole('button', { name: `Remove Items item ${position}` })
    .click()
}

test.describe('Rows a host hands a list', { tag: ['@e2e'] }, () => {
  // A host that keeps each report by its path is told that the last position
  // holds nothing, and builds a row there again to say so.
  test('stay as they were when the host builds the one removed again', async ({
    page,
  }) => {
    const labels = page.locator('form input[name$=".label"]')
    const rows = [{ label: 'A' }, { label: 'B' }, { label: 'C' }]
    await open(page, form([LABEL], rows, { holdEcho: true }))
    await expect(labels).toHaveCount(3)

    await removeRow(page, 1)
    await write(page, [{ label: 'B' }, { label: 'C' }, {}])
    await expect(labels).toHaveCount(2)
    await expect(labels.nth(0)).toHaveValue('B')
    await expect(labels.nth(1)).toHaveValue('C')

    await removeRow(page, 1)
    await write(page, [{ label: 'C' }, {}])
    await expect(labels).toHaveCount(1)
    await expect(labels).toHaveValue('C')

    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(labels).toHaveCount(2)
    await labels.nth(1).fill('D')
    await write(page, [{ label: 'C' }, { label: 'D' }])
    await expect(labels.nth(0)).toHaveValue('C')
    await expect(labels.nth(1)).toHaveValue('D')
  })

  // A host may keep in a row more than the list does.
  test('can refer back to the record they are in', async ({ page }) => {
    await open(page, form([LABEL], [{ label: 'One' }, { label: 'Two' }]))

    for (const version of ['1', '2']) {
      await page.evaluate((version) => {
        const record: Record<string, unknown> = { marker: version }
        record.items = ['One', 'Two'].map((label) => ({
          label: label + version,
          parent: record,
        }))
        ;(window as Host).__lunaWrite?.(record)
      }, version)
      await expect(field(page, 'items.1.label')).toHaveValue(`Two${version}`)
    }
  })

  // Adding a row reports every other one, the fields nobody sees included.
  for (const [when, before] of [
    ['had all along', [{ id: 'a1' }, { id: 'b2' }]],
    ['gives with it', [{}, {}]],
  ] as const) {
    test(`keep what the host ${when} under a hidden field a new definition brings`, async ({
      page,
    }) => {
      const events = captureValueChanges(page)
      const rows = [
        { id: 'a1', label: 'One' },
        { id: 'b2', label: 'Two' },
      ]
      const opening = before.map((row, at) => ({ ...row, label: `Row ${at}` }))
      await open(page, form([LABEL], opening))
      await expect(field(page, 'items.1.label')).toHaveValue('Row 1')
      await swap(page, form([LABEL, SIZE, ID], rows))
      await expect(field(page, 'items.1.size')).toBeVisible()

      await page.getByRole('button', { name: 'Add item' }).click()
      await expect(field(page, 'items.2.label')).toBeVisible()

      await expect
        .poll(() => lastEventFor(events, 'items')?.value)
        .toEqual([
          { id: 'a1', label: 'One', size: 'M' },
          { id: 'b2', label: 'Two', size: 'M' },
          expect.anything(),
        ])
    })
  }

  // Audit BUG-ED5: the host hands another record with as many rows, and the next
  // row added reports them with the hidden `id` of the record before. Drop .fail
  // once fixed.
  test.fail(
    'are reported with their own hidden values once the host changes the record',
    async ({ page }) => {
      const events = captureValueChanges(page)
      await open(page, form([LABEL, ID], [{ id: 'a1', label: 'One' }]))
      await write(page, [{ id: 'z9', label: 'Other' }])
      await expect(field(page, 'items.0.label')).toHaveValue('Other')

      await page.getByRole('button', { name: 'Add item' }).click()
      await expect(field(page, 'items.1.label')).toBeVisible()

      await expect
        .poll(() => lastEventFor(events, 'items')?.value, { timeout: 2000 })
        .toEqual([{ id: 'z9', label: 'Other' }, expect.anything()])
    }
  )

  test('keep a hidden value from a rule that only fills one that is empty', async ({
    page,
  }) => {
    const events = captureValueChanges(page)
    const change = [
      {
        action: 'value',
        onlyIfTargetEmpty: true,
        value: { 'items/id': 'new' },
      },
      { action: 'value', value: { 'items/size': '{value}' } },
    ]
    const fields = [{ ...LABEL, event: { change } }, ID, SIZE]
    await open(page, form(fields, [{ id: 'a1', label: 'One' }]))

    await field(page, 'items.0.label').fill('Other')
    await expect(field(page, 'items.0.size')).toHaveValue('Other')
    await page.getByRole('button', { name: 'Add item' }).click()

    await expect
      .poll(() => lastEventFor(events, 'items')?.value)
      .toEqual([{ id: 'a1', label: 'Other', size: 'Other' }, {}])
  })

  // The row put back moves the ones below it down, and each of them is still
  // the row it was.
  for (const { blank, fields, inside, stored, what } of [
    {
      blank: 'null',
      fields: [LABEL, SIZE],
      inside: {},
      stored: { size: null },
      what: 'one',
    },
    {
      blank: 'missing',
      fields: [LABEL, SIZE],
      inside: {},
      stored: {},
      what: 'one, with no key for a blank,',
    },
    {
      blank: 'null',
      fields: [LABEL, SIZE, NOTES],
      inside: { notes: [{ note: 'n1' }, { note: 'n2' }] },
      stored: { size: null },
      what: 'one with a list in it that',
    },
  ]) {
    test(`go on as they were below ${what} the host puts back`, async ({
      page,
    }) => {
      const rows = [
        { ...inside, label: 'A', size: 'S' },
        { ...inside, label: 'B', size: 'L' },
        { ...inside, label: 'C', size: 'XL' },
      ]
      await open(page, form(fields, rows, { blank }))
      await field(page, 'items.2.size').fill('')
      await removeRow(page, 1)
      await expect(field(page, 'items.1.label')).toHaveValue('C')
      await expect(field(page, 'items.1.size')).toHaveValue('')
      await field(page, 'items.1.label').focus()

      await write(page, [
        rows[0],
        rows[1],
        { ...inside, ...stored, label: 'C' },
      ])
      await expect(field(page, 'items.2.label')).toHaveValue('C')

      await expect(field(page, 'items.0.size')).toHaveValue('S')
      await expect(field(page, 'items.1.size')).toHaveValue('L')
      await expect(field(page, 'items.2.size')).toHaveValue('')
      await expect(field(page, 'items.2.label')).toBeFocused()
    })
  }

  // Two undos in a row: the row the first one put back is one of the list's when
  // the second puts another above it.
  test('go on as they were below two the host puts back one by one', async ({
    page,
  }) => {
    const [a, b] = [
      { label: 'A', size: 'S' },
      { label: 'B', size: 'L' },
    ]
    const c = { label: 'C', size: null }
    await open(
      page,
      form([LABEL, SIZE], [a, b, { ...c, size: 'XL' }], { blank: 'null' })
    )
    await field(page, 'items.2.size').fill('')
    await removeRow(page, 1)
    await removeRow(page, 1)
    await expect(field(page, 'items.0.label')).toHaveValue('C')

    await write(page, [b, c])
    await expect(field(page, 'items.1.label')).toHaveValue('C')
    await expect(field(page, 'items.1.size')).toHaveValue('')
    await field(page, 'items.0.label').focus()

    await write(page, [a, b, c])
    await expect(field(page, 'items.2.label')).toHaveValue('C')
    await expect(field(page, 'items.2.size')).toHaveValue('')
    await expect(field(page, 'items.1.label')).toHaveValue('B')
    await expect(field(page, 'items.1.label')).toBeFocused()
  })

  // The host answers and then takes the last row back while the list is away.
  test('are the ones left when a list that keeps them is shown again', async ({
    page,
  }) => {
    const labels = page.locator('form input[name$=".label"]')
    const hide = {
      action: 'state',
      state: { hidden: true },
      target: 'items',
      when: { operator: 'eq', value: true },
    }
    const definition = form(
      [LABEL],
      [{ label: 'A' }],
      { holdEcho: true },
      { keepValue: true }
    )
    const [marker, list] = definition.sections[0].fields
    await open(page, {
      ...definition,
      sections: [
        {
          fields: [
            marker,
            {
              event: { change: [hide] },
              label: 'Without items',
              name: 'without',
              type: 'checkbox',
            },
            list,
          ],
        },
      ],
    })
    const toggle = page.getByRole('checkbox', { name: /Without items/ })
    const add = page.getByRole('button', { name: 'Add item' })
    await add.click()
    await add.click()
    await expect(labels).toHaveCount(3)
    await toggle.click()
    await expect(labels.first()).toBeHidden()

    await write(page, [{ label: 'A' }, { label: '' }, { label: '' }])
    await write(page, [{ label: 'A' }, { label: '' }])
    await toggle.click()
    await expect(labels.first()).toBeVisible()

    await expect(labels).toHaveCount(2)
  })

  // The list read the row with a size when the form opened, and the host empties
  // it before a rule shows it for the first time.
  test('come on screen the way the host has them by then', async ({ page }) => {
    const show = {
      action: 'state',
      state: { hidden: false },
      target: 'items/size',
      when: 'B',
    }
    const fields = [
      { ...LABEL, event: { change: [show] } },
      { ...SIZE, hidden: true },
    ]
    await open(page, form(fields, [{ label: 'A', size: 'S' }]))
    await write(page, [{ label: 'A', size: '' }])

    await field(page, 'items.0.label').fill('B')
    await expect(field(page, 'items.0.size')).toBeVisible()
    await write(page)
    await expect(field(page, 'items.0.size')).toHaveValue('M')
  })

  // A host that keeps every name apart has what somebody typed in a row under
  // that name, and leaves it there when it writes other rows in the list.
  test('come on screen as written over what was typed under their names', async ({
    page,
  }) => {
    const rows = [{ label: 'A' }, { label: 'B' }, { label: 'C' }]
    await open(page, form([LABEL], rows, { nested: false }))
    await field(page, 'items.0.label').fill('typed')
    await removeRow(page, 2)
    await expect(field(page, 'items.1.label')).toHaveValue('C')

    await write(page, [{ label: 'X' }])
    await expect(field(page, 'items.1.label')).toHaveCount(0)
    await expect(field(page, 'items.0.label')).toHaveValue('X')

    await write(page, [{ label: 'Y' }, { label: 'Z' }])
    await expect(field(page, 'items.0.label')).toHaveValue('Y')
  })

  test('are all back in a host that keeps every name apart and writes the list alone', async ({
    page,
  }) => {
    const labels = page.locator('form input[name$=".label"]')
    const rows = [{ label: 'A' }, { label: 'B' }, { label: 'C' }]
    await open(page, form([LABEL], rows, { nested: false }))
    await removeRow(page, 1)
    await expect(labels).toHaveCount(2)
    await expect(labels.nth(0)).toHaveValue('B')

    await write(page, rows)
    await expect(labels).toHaveCount(3)
    await expect(labels.nth(0)).toHaveValue('A')
    await expect(labels.nth(1)).toHaveValue('B')
    await expect(labels.nth(2)).toHaveValue('C')
  })

  // They are not there to hold what somebody typed in a row long gone.
  test('come on screen after a row added to a list the host emptied', async ({
    page,
  }) => {
    const labels = page.locator('form input[name$=".label"]')
    const rows = [{ label: 'A' }, { label: 'B' }, { label: 'C' }]
    await open(page, form([LABEL], rows, { nested: false }))
    await labels.nth(2).fill('c')
    await write(page, [])
    await expect(labels).toHaveCount(0)
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(labels).toHaveCount(1)

    await write(page, [{ label: 'D' }, { label: 'E' }])

    await expect(labels).toHaveCount(2)
    await expect(labels.nth(0)).toHaveValue('D')
    await expect(labels.nth(1)).toHaveValue('E')
  })

  // A name the host leaves out is one it says nothing about.
  test('stay as they are when the host leaves the list out', async ({
    page,
  }) => {
    const labels = page.locator('form input[name$=".label"]')
    await open(page, { ...form([LABEL], []), value: {} })
    await write(page, [{ label: 'A' }, { label: 'B' }])
    await expect(labels).toHaveCount(2)

    await page.getByRole('button', { name: 'Reset values' }).click()
    await write(page)

    await expect(labels).toHaveCount(2)
    await expect(labels.nth(1)).toHaveValue('B')
  })

  // Audit BUG-ED9: a list that shows one row at least goes on showing the last
  // one's values after the host empties it. Drop .fail once fixed.
  test.fail('take the last one away when there are none', async ({ page }) => {
    await open(
      page,
      form([LABEL], [{ label: 'One' }], {}, { length: { min: 1 } })
    )
    await expect(field(page, 'items.0.label')).toHaveValue('One')

    await write(page, [])

    await expect(field(page, 'items.0.label')).toHaveValue('', {
      timeout: 2000,
    })
  })

  // Every object inherits a `constructor`: only what a row holds itself is a
  // value of the row.
  test('survive a removal whatever their fields are called', async ({
    page,
  }) => {
    const rows = ['A', 'B', 'C'].map((label) => ({
      constructor: label.toLowerCase(),
      label,
    }))
    await open(page, form([LABEL, NAMED], rows))
    await expect(field(page, 'items.2.label')).toHaveValue('C')

    await removeRow(page, 1)
    await expect(field(page, 'items.2.label')).toHaveCount(0)
    await write(page)

    await expect(field(page, 'items.0.label')).toHaveValue('B')
    await expect(field(page, 'items.1.label')).toHaveValue('C')
    await expect(field(page, 'items.2.label')).toHaveCount(0)
  })
})
