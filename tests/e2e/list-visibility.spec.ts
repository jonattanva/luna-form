import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { captureValueChanges, lastEventFor } from './support/value-changes'

const getSelect = (page: Page, label: string) => {
  return page
    .locator('[data-slot="field"]')
    .filter({ hasText: label })
    .getByRole('combobox')
    .first()
}

const LABEL = { label: 'Label', name: 'label', type: 'input/text' }
const SIZE = {
  defaultValue: 'M',
  label: 'Size',
  name: 'size',
  type: 'input/text',
}

// A checkbox that takes `target` off the screen while it is ticked.
const without = (target: string, label = 'Without it') => ({
  event: {
    change: [{ action: 'state', state: { hidden: true }, target, when: true }],
  },
  label,
  name: 'without',
  type: 'checkbox',
})

const list = (name: string, fields: readonly object[]) => ({
  fields,
  label: 'Items',
  name,
  type: 'list',
})

const values = (page: Page) => page.locator('form input[name^="items."]')

const tag = (page: Page, name: string) =>
  page.locator(`input[name="items.0.tags.0.${name}"]`)

// Writes as the host, by code, over what it holds.
async function write(page: Page, values: Record<string, unknown>) {
  await page.evaluate((written) => {
    const { __lunaWrite: write } = window as Window & {
      __lunaWrite?: (values: Record<string, unknown>) => void
    }
    if (!write) {
      throw new Error('The page has no host to write with')
    }
    write(written)
  }, values)
}

async function hideAndShow(page: Page, label = 'Without it') {
  const toggle = page.getByRole('checkbox', { name: label })
  await toggle.click()
  await expect(page.locator('input[name$=".label"]')).toHaveCount(0)
  await toggle.click()
}

test.describe('List visibility', { tag: ['@e2e'] }, () => {
  test('should not render list with static hidden:true on load', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [{
          "fields": [
            { "label": "Name", "name": "name", "type": "input/text" },
            {
              "label": "Items",
              "name": "items",
              "type": "list",
              "hidden": true,
              "fields": [{ "name": "value", "type": "input/text" }]
            }
          ]
        }]
      }`
    )

    await page.goto('')

    const fieldset = page.locator('fieldset[id="items"]')
    await expect(fieldset).toHaveCount(0)
  })

  test('should show list when state event sets hidden:false', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [{
          "fields": [
            {
              "label": "Type",
              "name": "type",
              "type": "select",
              "source": [
                { "label": "Simple", "value": "simple" },
                { "label": "List", "value": "list" }
              ],
              "event": {
                "change": [{
                  "action": "state",
                  "target": "items",
                  "state": { "hidden": false },
                  "when": "list"
                }]
              }
            },
            {
              "label": "Items",
              "name": "items",
              "type": "list",
              "hidden": true,
              "fields": [{ "name": "value", "label": "Value", "type": "input/text" }]
            }
          ]
        }]
      }`
    )

    await page.goto('')

    const fieldset = page.locator('fieldset[id="items"]')
    await expect(fieldset).toHaveCount(0)

    const typeSelect = getSelect(page, 'Type')
    await typeSelect.click()
    await page.getByRole('option', { name: 'List' }).click()

    await expect(fieldset).toBeVisible()

    await typeSelect.click()
    await page.getByRole('option', { name: 'Simple' }).click()

    await expect(fieldset).toHaveCount(0)
  })

  test('starts from the rows the host holds when a rule shows it again', async ({
    page,
  }) => {
    await inject(
      page,
      JSON.stringify({
        sections: [
          {
            fields: [
              {
                label: 'Type',
                name: 'type',
                type: 'select',
                source: [
                  { label: 'Simple', value: 'simple' },
                  { label: 'List', value: 'list' },
                ],
                event: {
                  change: [
                    {
                      action: 'state',
                      target: 'items',
                      state: { hidden: false },
                      when: 'list',
                    },
                  ],
                },
              },
              {
                label: 'Items',
                name: 'items',
                type: 'list',
                hidden: true,
                fields: [{ label: 'Value', name: 'value', type: 'input/text' }],
              },
            ],
          },
        ],
      })
    )

    await page.goto('/reactive')

    const typeSelect = getSelect(page, 'Type')
    await typeSelect.click()
    await page.getByRole('option', { name: 'List', exact: true }).click()
    await expect(page.locator('fieldset[id="items"]')).toBeVisible()

    await typeSelect.click()
    await page.getByRole('option', { name: 'Simple', exact: true }).click()
    await expect(page.locator('fieldset[id="items"]')).toHaveCount(0)

    await write(page, { items: [{ value: 'One' }, { value: 'Two' }] })

    await typeSelect.click()
    await page.getByRole('option', { name: 'List', exact: true }).click()

    await expect(page.locator('input[name="items.0.value"]')).toHaveValue('One')
    await expect(page.locator('input[name="items.1.value"]')).toHaveValue('Two')
  })

  // What a rule takes is gone, whatever the host does with the report.
  for (const [what, route, host] of [
    ['has yet to answer', '/reactive', { holdEcho: true }],
    ['never hands anything back', '', {}],
    ['does not listen', '/reactive', { listens: false }],
    ['keeps every name apart', '/reactive', {}],
    ['keeps the rows it is told of', '/reactive', { nested: true }],
  ] as const) {
    test(`opens anew from a rule when the host ${what}`, async ({ page }) => {
      const items = ['A', 'B', 'C'].map((label) => ({ label, size: 'S' }))
      const fields = [without('items'), list('items', [LABEL, SIZE])]
      await inject(
        page,
        JSON.stringify({ host, sections: [{ fields }], value: { items } })
      )
      await page.goto(route)
      await page.getByRole('button', { name: 'Remove Items item 1' }).click()
      const first = page.locator('input[name="items.0.label"]')
      await expect(first).toHaveValue('B')
      await first.fill('typed')

      await hideAndShow(page)

      await expect(values(page)).toHaveCount(2)
      await expect(values(page).nth(0)).toHaveValue('')
      await expect(values(page).nth(1)).toHaveValue('M')
    })
  }

  test('comes back blank inside a row when the host took what it was told', async ({
    page,
  }) => {
    const items = [{ tags: [{ label: 'x', size: 'S' }] }]
    const tags = list('tags', [LABEL, SIZE])
    const fields = [list('items', [without('items/tags'), tags])]
    await inject(
      page,
      JSON.stringify({ sections: [{ fields }], value: { items } })
    )
    await page.goto('/reactive')
    await expect(tag(page, 'label')).toHaveValue('x')

    await hideAndShow(page)

    await expect(tag(page, 'size')).toHaveValue('M')
    await expect(tag(page, 'label')).toHaveValue('')
  })

  test('stays without the rows a rule took when the list around it is put away', async ({
    page,
  }) => {
    const tags = {
      ...list('tags', [LABEL]),
      advanced: { action: 'Add tag', length: { min: 0 } },
    }
    const items = {
      ...list('items', [without('items/tags'), tags]),
      advanced: { keepValue: true },
    }
    const fields = [without('items', 'Without all'), items]
    await inject(page, JSON.stringify({ sections: [{ fields }] }))
    await page.goto('/reactive')
    const add = page.getByRole('button', { name: 'Add tag' })
    await add.click()
    await add.click()
    await expect(page.locator('input[name$=".label"]')).toHaveCount(2)

    await hideAndShow(page)
    await hideAndShow(page, 'Without all')

    await add.click()
    await expect(page.locator('input[name$=".label"]')).toHaveCount(1)
  })

  test('is reported without rows inside a row while a rule has it away', async ({
    page,
  }) => {
    const items = [{ tags: [{ label: 'x', size: 'S' }] }]
    const tags = list('tags', [LABEL, SIZE])
    const fields = [list('items', [without('items/tags'), tags])]
    const events = captureValueChanges(page)
    await inject(
      page,
      JSON.stringify({ sections: [{ fields }], value: { items } })
    )
    await page.goto('')
    await page.getByRole('checkbox', { name: 'Without it' }).click()
    await expect(tag(page, 'label')).toHaveCount(0)

    await page.getByRole('button', { name: 'Add item' }).click()

    await expect
      .poll(() => lastEventFor(events, 'items')?.value)
      .toEqual([{ without: true }, {}])
  })

  // The host gives the row its id once it has saved it, and no field on screen
  // holds one.
  test('is reported with the id the host gave its row while it is put away', async ({
    page,
  }) => {
    const id = { hidden: true, label: 'Id', name: 'id', type: 'input/text' }
    const tags = {
      ...list('tags', [LABEL, id]),
      advanced: { keepValue: true },
    }
    const fields = [list('items', [without('items/tags'), tags])]
    const events = captureValueChanges(page)
    await inject(
      page,
      JSON.stringify({
        sections: [{ fields }],
        value: { items: [{ tags: [{ label: 'x' }] }] },
      })
    )
    await page.goto('/reactive')
    await expect(tag(page, 'label')).toHaveValue('x')

    await write(page, { items: [{ tags: [{ id: 't1', label: 'x' }] }] })
    await page.getByRole('checkbox', { name: 'Without it' }).click()
    await expect(tag(page, 'label')).toBeHidden()

    await page.getByRole('button', { name: 'Add item' }).click()

    await expect
      .poll(() => lastEventFor(events, 'items')?.value)
      .toEqual([{ tags: [{ id: 't1', label: 'x' }], without: true }, {}])
  })

  test('should render list when at least one internal field is visible', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [{
          "fields": [
            {
              "label": "Items",
              "name": "items",
              "type": "list",
              "fields": [
                { "name": "hidden_value", "type": "input/text", "hidden": true },
                { "name": "visible_value", "label": "Visible Value", "type": "input/text" }
              ]
            }
          ]
        }]
      }`
    )

    await page.goto('')

    const fieldset = page.locator('fieldset[id="items"]')
    await expect(fieldset).toBeVisible()
  })
})
