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

function form(
  fields: readonly object[],
  items: readonly Row[],
  host: Record<string, unknown> = {},
  length: Record<string, unknown> = { min: 0 }
) {
  return {
    host: { nested: true, ...host },
    sections: [
      {
        fields: [
          MARKER,
          {
            advanced: { length },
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
  // Audit BUG-ED1: the host hands three rows after one of three was removed, and
  // the list reads them as the three from before, which hold nothing in common
  // with them. The row that moved up takes the values of the one after it, and
  // one row is lost, on screen and in what the form sends. Drop .fail once fixed.
  test.fail(
    'are its own when they hold nothing the list reported',
    async ({ page }) => {
      const rows = [{ label: 'A' }, { label: 'B' }, { label: 'C' }]
      await open(page, form([LABEL], rows, { holdEcho: true }))
      await expect(field(page, 'items.2.label')).toHaveValue('C')

      await removeRow(page, 1)
      await expect(field(page, 'items.2.label')).toHaveCount(0)
      await write(page, [{ label: 'B' }, { label: 'C' }, {}])

      await expect(field(page, 'items.0.label')).toHaveValue('B', {
        timeout: 2000,
      })
    }
  )

  // Audit BUG-ED2: the second time the host hands new rows the form disappears,
  // because the list compares each whole row and one of its keys leads back to
  // the record it is in. Drop .fail once fixed.
  test.fail('can refer back to the record they are in', async ({ page }) => {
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
      await expect(field(page, 'items.1.label')).toHaveValue(`Two${version}`, {
        timeout: 2000,
      })
    }
  })

  // Audit BUG-ED3: a field nobody sees, brought by a new definition, goes out
  // with no value when a row is added, and the host loses what it held in every
  // row. Drop .fail once fixed.
  test.fail(
    'keep what they hold under a hidden field a new definition brings',
    async ({ page }) => {
      const events = captureValueChanges(page)
      const rows = [
        { id: 'a1', label: 'One' },
        { id: 'b2', label: 'Two' },
      ]
      await open(page, form([LABEL], rows))
      await swap(page, form([LABEL, SIZE, ID], rows))
      await expect(field(page, 'items.1.size')).toBeVisible()

      await page.getByRole('button', { name: 'Add item' }).click()
      await expect(field(page, 'items.2.label')).toBeVisible()

      await expect
        .poll(() => lastEventFor(events, 'items')?.value, { timeout: 2000 })
        .toEqual([
          expect.objectContaining({ id: 'a1' }),
          expect.objectContaining({ id: 'b2' }),
          expect.anything(),
        ])
    }
  )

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

  // Audit BUG-ED7: undoing the removal of a row gives the emptied field of a row
  // below its default back, though that row never went. Drop .fail once fixed.
  test.fail(
    'leave empty what somebody emptied in a row below one put back',
    async ({ page }) => {
      const rows = [
        { label: 'A', size: 'S' },
        { label: 'B', size: 'L' },
        { label: 'C', size: 'XL' },
      ]
      await open(page, form([LABEL, SIZE], rows, { blank: 'null' }))
      await field(page, 'items.2.size').fill('')
      await removeRow(page, 1)
      await expect(field(page, 'items.1.label')).toHaveValue('C')
      await expect(field(page, 'items.1.size')).toHaveValue('')

      await write(page, [rows[0], rows[1], { label: 'C', size: null }])
      await expect(field(page, 'items.2.label')).toHaveValue('C')

      await expect(field(page, 'items.2.size')).toHaveValue('', {
        timeout: 2000,
      })
    }
  )

  // Audit BUG-ED9: a list that shows one row at least goes on showing the last
  // one's values after the host empties it. Drop .fail once fixed.
  test.fail('take the last one away when there are none', async ({ page }) => {
    await open(page, form([LABEL], [{ label: 'One' }], {}, { min: 1 }))
    await expect(field(page, 'items.0.label')).toHaveValue('One')

    await write(page, [])

    await expect(field(page, 'items.0.label')).toHaveValue('', {
      timeout: 2000,
    })
  })

  // Audit SEC-ED1: a field called like a member every object inherits is
  // reported, for the row that is gone, with that member as its value. The host
  // builds the row again and one of the others is lost. Drop .fail once fixed.
  test.fail(
    'survive a removal whatever their fields are called',
    async ({ page }) => {
      const named = { label: 'Named', name: 'constructor', type: 'input/text' }
      const rows = ['A', 'B', 'C'].map((label) => ({
        constructor: label.toLowerCase(),
        label,
      }))
      await open(page, form([LABEL, named], rows))
      await expect(field(page, 'items.2.label')).toHaveValue('C')

      await removeRow(page, 1)
      await expect(field(page, 'items.2.label')).toHaveCount(0)
      await write(page)

      await expect(field(page, 'items.0.label')).toHaveValue('B', {
        timeout: 2000,
      })
    }
  )
})
