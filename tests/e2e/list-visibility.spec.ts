import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

const getSelect = (page: Page, label: string) => {
  return page
    .locator('[data-slot="field"]')
    .filter({ hasText: label })
    .getByRole('combobox')
    .first()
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
        host: { nested: true },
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

    await page.evaluate(() => {
      const write = (
        window as Window & {
          __lunaWrite?: (values: Record<string, unknown>) => void
        }
      ).__lunaWrite
      if (!write) {
        throw new Error('The page has no host to write with')
      }
      write({ items: [{ value: 'One' }, { value: 'Two' }] })
    })

    await typeSelect.click()
    await page.getByRole('option', { name: 'List', exact: true }).click()

    await expect(page.locator('input[name="items.0.value"]')).toHaveValue('One')
    await expect(page.locator('input[name="items.1.value"]')).toHaveValue('Two')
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
