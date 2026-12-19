import { expect, test } from '@playwright/test'
import { inject } from './support/inject'

// A transient control only writes into other fields and keeps nothing of its
// own, so what the form submits carries the field it wrote and not the control.
const FORM = {
  sections: [
    {
      fields: [
        {
          label: 'Preset',
          name: 'preset',
          type: 'input/text',
          advanced: { transient: true },
          event: {
            change: [{ action: 'value', value: { target: '{value}' } }],
          },
        },
        { label: 'Target', name: 'target', type: 'input/text' },
      ],
    },
  ],
}

// The same control in each row of a list, writing into the row it sits in.
// A row removed before it moves the others up, so a row's place on screen is
// no longer the one it was born with.
const LIST_FORM = {
  sections: [
    {
      fields: [
        {
          label: 'Items',
          name: 'items',
          type: 'list',
          fields: [
            {
              label: 'Preset',
              name: 'preset',
              type: 'input/text',
              advanced: { transient: true },
              event: {
                change: [
                  { action: 'value', value: { 'items/target': '{value}' } },
                ],
              },
            },
            { label: 'Target', name: 'target', type: 'input/text' },
          ],
        },
      ],
    },
  ],
  value: { items: [{}, {}, {}] },
}

test.describe('A transient control on submit', { tag: ['@e2e'] }, () => {
  test('is left out of what the form submits', async ({ page }) => {
    await inject(page, JSON.stringify(FORM))
    await page.goto('/')
    await page.locator('input[name="preset"]').fill('hello')
    await expect(page.locator('input[name="target"]')).toHaveValue('hello')

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.getByText('Form submitted successfully')).toBeVisible()

    const submitted = page.locator('pre code')
    await expect(submitted).toContainText('"target": "hello"')
    await expect(submitted).not.toContainText('"preset"')
  })

  test('is left out of every row of a list', async ({ page }) => {
    await inject(page, JSON.stringify(LIST_FORM))
    await page.goto('/')
    await page
      .getByRole('button', { name: 'Remove Items item 1', exact: true })
      .click()
    await expect(page.locator('input[name="items.2.preset"]')).toHaveCount(0)
    await page.locator('input[name="items.1.preset"]').fill('second')
    await expect(page.locator('input[name="items.1.target"]')).toHaveValue(
      'second'
    )

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.getByText('Form submitted successfully')).toBeVisible()

    const submitted = page.locator('pre code')
    await expect(submitted).toContainText('"target": "second"')
    await expect(submitted).not.toContainText('"preset"')
  })
})
