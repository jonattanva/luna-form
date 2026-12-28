import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { captureValueChanges } from './support/value-changes'

// A rule outside a list names what is in its rows the way the host does, by
// position: `groups.0.checks` is the first group's list, whichever group is the
// first by then.

const TEXT = 'input/text'

async function open(page: Page, definition: object) {
  await inject(page, JSON.stringify({ host: { nested: true }, ...definition }))
  await page.goto('/reactive')
  await expect(page.locator('input[name="mode"]')).toBeVisible()
}

function field(page: Page, name: string) {
  return page.locator(`form input[name="${name}"]`)
}

test.describe(
  'A row named by its position after the first one is removed',
  { tag: ['@e2e'] },
  () => {
    // Audit BUG-ED8: the rule still looks for the row that was first when the
    // form opened, so it writes nothing and tells nobody. Drop .fail once fixed.
    test.fail('is the one a rule outside writes', async ({ page }) => {
      await open(page, {
        sections: [
          {
            fields: [
              {
                event: {
                  change: [
                    {
                      action: 'value',
                      value: { 'groups.0.checks': [{ text: '{value}' }] },
                    },
                  ],
                },
                label: 'Mode',
                name: 'mode',
                type: TEXT,
              },
              {
                fields: [
                  { label: 'Name', name: 'name', type: TEXT },
                  {
                    fields: [{ label: 'Text', name: 'text', type: TEXT }],
                    label: 'Checks',
                    name: 'checks',
                    type: 'list',
                  },
                ],
                label: 'Groups',
                name: 'groups',
                type: 'list',
              },
            ],
          },
        ],
        value: {
          groups: [
            { checks: [{ text: 'a' }], name: 'A' },
            { checks: [{ text: 'b' }], name: 'B' },
          ],
        },
      })
      await page.getByRole('button', { name: 'Remove Groups item 1' }).click()
      await expect(field(page, 'groups.0.name')).toHaveValue('B')

      await field(page, 'mode').fill('ruled')

      await expect(field(page, 'groups.0.checks.0.text')).toHaveValue('ruled', {
        timeout: 2000,
      })
    })

    // Audit BUG-ED8: hiding the list tells the host about `items.1` and
    // `items.2`, one place off, so the first row stays with the host and comes
    // back when the list is shown. Drop .fail once fixed.
    test.fail(
      'is told to the host when a rule hides the list',
      async ({ page }) => {
        const events = captureValueChanges(page)
        await open(page, {
          sections: [
            {
              fields: [
                {
                  event: {
                    change: [
                      {
                        action: 'state',
                        state: { hidden: true },
                        target: 'items',
                        when: 'off',
                      },
                    ],
                  },
                  label: 'Mode',
                  name: 'mode',
                  type: TEXT,
                },
                {
                  fields: [{ label: 'Label', name: 'label', type: TEXT }],
                  label: 'Items',
                  name: 'items',
                  type: 'list',
                },
              ],
            },
          ],
          value: { items: [{ label: 'A' }, { label: 'B' }, { label: 'C' }] },
        })
        await page.getByRole('button', { name: 'Remove Items item 1' }).click()
        await expect(field(page, 'items.0.label')).toHaveValue('B')
        await expect(field(page, 'items.2.label')).toHaveCount(0)

        await field(page, 'mode').fill('off')
        await expect(field(page, 'items.0.label')).toHaveCount(0)

        const cleared = () =>
          events
            .slice(events.findIndex(({ value }) => value === 'off'))
            .map(({ name }) => name)
            .filter((name) => name.endsWith('.label'))
        await expect
          .poll(cleared, { timeout: 2000 })
          .toEqual(['items.0.label', 'items.1.label'])
      }
    )
  }
)
