import { expect, test, type Page } from '@playwright/test'
import { captureValueChanges } from './support/value-changes'
import { inject } from './support/inject'

// The host writing values of its own, by code: an undo, a record swapped.
async function write(page: Page, values: Record<string, unknown>) {
  await page.evaluate(
    (written) =>
      (
        window as Window & {
          __lunaWrite?: (values: Record<string, unknown>) => void
        }
      ).__lunaWrite?.(written),
    values
  )
}

test.describe(
  'First user change is honored when defaultValue is set',
  {
    tag: ['@e2e'],
  },
  () => {
    test('select/active with string "false" defaultValue switches to Yes on the first click', async ({
      page,
    }) => {
      await inject(
        page,
        `{
            "sections": [
                {
                    "fields": [
                        {
                            "label": "Active",
                            "name": "active",
                            "type": "select/active",
                            "required": true,
                            "defaultValue": "false"
                        }
                    ]
                }
            ]
        }`
      )

      await page.goto('')

      const select = page.getByRole('combobox')
      await expect(select).toContainText('No')

      await select.click()
      await page.getByRole('option', { name: 'Yes' }).click()

      await expect(select).toContainText('Yes')

      await page.getByRole('button', { name: 'Submit' }).click()
      await expect(page.getByText('Form submitted successfully')).toBeVisible()
      await expect(page.locator('pre code')).toContainText('"active": true')
    })

    test('select with string defaultValue switches options on the first click', async ({
      page,
    }) => {
      await inject(
        page,
        `{
            "sections": [
                {
                    "fields": [
                        {
                            "label": "Priority",
                            "name": "priority",
                            "type": "select",
                            "defaultValue": "low",
                            "source": [
                                { "label": "Low", "value": "low" },
                                { "label": "Medium", "value": "med" },
                                { "label": "High", "value": "high" }
                            ]
                        }
                    ]
                }
            ]
        }`
      )

      await page.goto('')

      const select = page.getByRole('combobox')
      await expect(select).toContainText('Low')

      await select.click()
      await page.getByRole('option', { name: 'High' }).click()

      await expect(select).toContainText('High')

      await page.getByRole('button', { name: 'Submit' }).click()
      await expect(page.getByText('Form submitted successfully')).toBeVisible()
      await expect(page.locator('pre code')).toContainText('"priority": "high"')
    })

    test('select/active with defaultValue switches on first click when form has a value prop for another field', async ({
      page,
    }) => {
      await inject(
        page,
        `{
            "value": { "name": "test" },
            "sections": [
                {
                    "fields": [
                        {
                            "label": "Name",
                            "name": "name",
                            "type": "input/text"
                        },
                        {
                            "label": "Active",
                            "name": "active",
                            "type": "select/active",
                            "defaultValue": "false"
                        }
                    ]
                }
            ]
        }`
      )

      await page.goto('')

      const select = page.getByRole('combobox')
      await expect(select).toContainText('No')

      await select.click()
      await page.getByRole('option', { name: 'Yes' }).click()

      await expect(select).toContainText('Yes')
    })

    // A control of the host's own, under a type of its own. The form puts a value
    // in it when it opens and whenever the host writes one, and used to take the
    // next empty change for the control's answer to that, whoever made it: the
    // first time a person cleared it, the value stayed.
    test('a control of a type of its own is cleared the first time', async ({
      page,
    }) => {
      await inject(
        page,
        JSON.stringify({
          sections: [
            { fields: [{ label: 'Stars', name: 'stars', type: 'rating' }] },
          ],
          value: { stars: '3' },
        })
      )
      await page.goto('/reactive')
      const stars = page.locator('input[name="stars"]')
      await expect(stars).toHaveValue('3')
      await stars.fill('')
      await expect(stars).toHaveValue('')

      await write(page, { stars: '4' })
      await expect(stars).toHaveValue('4')
      await stars.fill('')
      await expect(stars).toHaveValue('')
    })

    // The answer itself: a select handed a value it has no option for can report
    // an empty change from an effect. Nobody chose it, and the value stays.
    for (const [when, opened] of [
      ['as the form opens', 'retired'],
      ['when the host writes it', 'basic'],
    ] as const) {
      test(`a control that answers a value with an empty change keeps it ${when}`, async ({
        page,
      }) => {
        const changes = captureValueChanges(page)
        await inject(
          page,
          JSON.stringify({
            sections: [
              {
                fields: [
                  {
                    label: 'Plan',
                    name: 'plan',
                    type: 'plan',
                    description: 'On {value}',
                  },
                  { label: 'Last', name: 'last', type: 'input/text' },
                ],
              },
            ],
            value: { plan: opened },
          })
        )
        await page.goto('/reactive')
        await expect(page.getByText(`On ${opened}`)).toBeVisible()

        await write(page, { plan: 'retired' })
        await expect(page.getByText('On retired')).toBeVisible()

        await page.locator('input[name="last"]').fill('x')
        await expect
          .poll(() => changes.map(({ name, value }) => [name, value]))
          .toEqual([['last', 'x']])
        await expect(page.getByText('On retired')).toBeVisible()
      })
    }
  }
)
