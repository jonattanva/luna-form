import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

// A `value` rule that writes into a field with `state` rules of its own:
// picking a template sets the kind, and a hidden kind hides the body and
// empties it. Whether the kind's rules ran depended on the kind's past. The
// first value it ever held ran them, through the run a field makes once it
// first holds something; a kind chosen by hand had already made that run, so a
// template that set it afterwards ran nothing, and the form showed and
// submitted a body its own kind had hidden.
const FORM = JSON.stringify({
  sections: [
    {
      fields: [
        {
          label: 'Template',
          name: 'template',
          type: 'select',
          source: [
            { label: 'With body', value: 'with', kind: 'shown' },
            { label: 'Without body', value: 'without', kind: 'hidden' },
          ],
          event: {
            change: [{ action: 'value', value: { kind: '{kind}' } }],
          },
        },
        {
          label: 'Kind',
          name: 'kind',
          type: 'select',
          source: [
            { label: 'Shown', value: 'shown' },
            { label: 'Hidden', value: 'hidden' },
          ],
          event: {
            change: [
              {
                action: 'state',
                target: 'body',
                state: { hidden: true },
                when: 'hidden',
              },
            ],
          },
        },
        { label: 'Body', name: 'body', type: 'input/text' },
      ],
    },
  ],
})

const BODY = 'Hello, this is the body'

function select(page: Page, label: string) {
  return page
    .locator('[data-slot="field"]')
    .filter({ hasText: label })
    .getByRole('combobox')
    .first()
}

// Returns once the select has closed and handed focus back to its trigger, so
// the next field is not typed into while the popup is still leaving.
async function choose(page: Page, label: string, option: string) {
  await select(page, label).click()
  await page.getByRole('option', { name: option, exact: true }).click()
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(select(page, label)).toBeFocused()
}

function body(page: Page) {
  return page.locator('input[name="body"]')
}

async function openWithBody(page: Page) {
  await inject(page, FORM)
  await page.goto('/reactive')
  await body(page).fill(BODY)
}

// What the form sends, once it has said it sent it.
async function submit(page: Page) {
  await page.getByRole('button', { name: 'Submit', exact: true }).click()
  await expect(page.getByText('Form submitted successfully')).toBeVisible()
  return page.locator('pre code')
}

test.describe(
  'A value rule writing a field with rules of its own',
  { tag: ['@e2e'] },
  () => {
    test('runs the kind rules when the template sets a kind never chosen', async ({
      page,
    }) => {
      await openWithBody(page)

      await choose(page, 'Template', 'Without body')

      await expect(select(page, 'Kind')).toContainText('Hidden')
      await expect(body(page)).toBeHidden()
      await expect(await submit(page)).not.toContainText('"body"')
    })

    // The kind's rules do not run when a rule writes a kind chosen by hand
    // before, so the body stays on screen and is submitted. Drop .fail once
    // fixed.
    test.fail(
      'runs the kind rules when the template sets a kind chosen by hand',
      async ({ page }) => {
        await openWithBody(page)
        await choose(page, 'Kind', 'Shown')

        await choose(page, 'Template', 'Without body')

        await expect(select(page, 'Kind')).toContainText('Hidden')
        await expect(body(page)).toBeHidden()
        await expect(await submit(page)).not.toContainText('"body"')
      }
    )
  }
)
