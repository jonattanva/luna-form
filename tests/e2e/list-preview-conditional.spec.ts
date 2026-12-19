import { expect, test } from '@playwright/test'
import { inject } from './support/inject'

const CONDITIONAL_FIXTURE = `{
  "sections": [
    {
      "fields": [
        {
          "label": "Field",
          "name": "field",
          "type": "list",
          "advanced": {
            "collapsed": true,
            "preview": {
              "label": "label",
              "tags": [
                "type",
                {
                  "field": "name",
                  "when": { "field": "name", "operator": "neq", "value": "" }
                }
              ],
              "badge": {
                "when": { "field": "required", "operator": "eq", "value": true },
                "label": "Required"
              }
            }
          },
          "fields": [
            { "name": "label", "label": "Label", "type": "input/text" },
            { "name": "name", "label": "Name", "type": "input/text" },
            { "name": "type", "label": "Type", "type": "input/text" },
            { "name": "required", "label": "Required", "type": "input/text" }
          ]
        }
      ]
    }
  ],
  "value": {
    "field": [
      { "label": "Email", "name": "email", "type": "text", "required": true },
      { "label": "Phone", "name": "", "type": "text", "required": false }
    ]
  }
}`

// A row's label that shows only while the row has a name, for a condition that
// has to follow what is typed in the row.
const CONDITIONAL_LABEL_FIXTURE = {
  sections: [
    {
      fields: [
        {
          label: 'Field',
          name: 'field',
          type: 'list',
          advanced: {
            collapsed: true,
            preview: {
              label: {
                field: 'label',
                when: { field: 'name', operator: 'neq', value: '' },
              },
            },
          },
          fields: [
            { name: 'label', label: 'Label', type: 'input/text' },
            { name: 'name', label: 'Name', type: 'input/text' },
          ],
        },
      ],
    },
  ],
  value: { field: [{ label: 'Phone', name: '' }] },
}

// A row's tag that shows only while the row's own `value` field reads
// `urgent`: a condition written as a bare string names no field.
const VALUE_CONDITION_FIXTURE = {
  sections: [
    {
      fields: [
        {
          label: 'Task',
          name: 'task',
          type: 'list',
          advanced: {
            collapsed: true,
            preview: { tags: [{ field: 'title', when: 'urgent' }] },
          },
          fields: [
            { name: 'title', label: 'Title', type: 'input/text' },
            { name: 'value', label: 'Priority', type: 'input/text' },
          ],
        },
      ],
    },
  ],
  value: { task: [{ title: 'Call back', value: 'later' }] },
}

test.describe('List Preview Conditional', { tag: ['@e2e'] }, () => {
  test.beforeEach(async ({ page }) => {
    await inject(page, CONDITIONAL_FIXTURE)
    await page.goto('')
  })

  test('badge with static label renders when condition matches', async ({
    page,
  }) => {
    // A leaf field is also labelled "Required"; it lives (hidden) inside the
    // collapsed card content, so scope to the visible preview badge to avoid a
    // strict-mode match against those hidden labels.
    const badge = page.getByText('Required', { exact: true }).filter({
      visible: true,
    })
    await expect(badge).toBeVisible()
    await expect(badge).toHaveClass(/bg-primary/)
    await expect(badge).toHaveClass(/text-primary-foreground/)
  })

  test('badge is hidden when condition does not match', async ({ page }) => {
    // Second item has required=false, so its row must NOT contain "Required".
    const phoneCard = page
      .locator('[data-slot="list-item-card"]')
      .filter({ hasText: 'Phone' })
    await expect(phoneCard.getByText('Required')).toBeHidden()
  })

  test('conditional tag is omitted when condition does not match', async ({
    page,
  }) => {
    // Tag with `when: name neq ""` should be hidden when name is empty.
    const phoneCard = page
      .locator('[data-slot="list-item-card"]')
      .filter({ hasText: 'Phone' })
    // Type ("text") is unconditional and should still be visible.
    await expect(phoneCard.getByText('text')).toBeVisible()
    // The empty name tag should not render any text for "name".
    await expect(phoneCard.locator('text=email')).toHaveCount(0)
  })

  test('conditional tag renders when condition matches', async ({ page }) => {
    const emailCard = page
      .locator('[data-slot="list-item-card"]')
      .filter({ hasText: 'Email' })
    await expect(emailCard.getByText('email', { exact: true })).toBeVisible()
    await expect(emailCard.getByText('text', { exact: true })).toBeVisible()
  })

  test('label follows a condition on what is typed in the row', async ({
    page,
  }) => {
    await inject(page, JSON.stringify(CONDITIONAL_LABEL_FIXTURE))
    await page.goto('')

    const card = page.locator('[data-slot="list-item-card"]')
    const toggle = card.getByRole('button', { name: /Field 1|Phone/ }).first()
    await expect(toggle).toContainText('Field 1')
    await expect(toggle).not.toContainText('Phone')

    await toggle.click()
    await page
      .getByRole('textbox', { name: 'Name (Optional)', exact: true })
      .fill('phone')
    await toggle.click()
    await expect(toggle).toContainText('Phone')

    await toggle.click()
    await page
      .getByRole('textbox', { name: 'Name (Optional)', exact: true })
      .fill('')
    await toggle.click()
    await expect(toggle).toContainText('Field 1')
  })

  test('tag follows a condition on the row value as it is typed', async ({
    page,
  }) => {
    await inject(page, JSON.stringify(VALUE_CONDITION_FIXTURE))
    await page.goto('')

    const card = page.locator('[data-slot="list-item-card"]')
    const toggle = card.getByRole('button', { name: /Task 1/ }).first()
    await expect(card.getByText('Call back', { exact: true })).toBeHidden()

    await toggle.click()
    await page
      .getByRole('textbox', { name: 'Priority (Optional)', exact: true })
      .fill('urgent')
    await toggle.click()
    await expect(card.getByText('Call back', { exact: true })).toBeVisible()
  })

  test('string-based preview keeps backward compatibility', async ({
    page,
  }) => {
    // The label uses the simple string form ("label") and should resolve to
    // the actual field value, exactly like before this change.
    await expect(
      page.getByRole('button', { name: /Email|Collapse|Expand/ }).first()
    ).toContainText('Email')
  })
})
