import { expect, test, type Page } from '@playwright/test'
import { captureValueChanges } from './support/value-changes'
import { inject } from './support/inject'

// The host writing values of its own, by code: an undo, a record swapped.
async function write(page: Page, values: Record<string, unknown>) {
  await page.waitForFunction(() => '__lunaWrite' in window)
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

    // The answer itself: a control can report from an effect the value it is
    // handed or, when it has no option for it, an empty one. Nobody chose either.
    for (const [what, opened, given] of [
      ['the value it opens with', 'basic', 'basic'],
      ['one it opens with and does not know', 'retired', 'retired'],
      ['one the host writes', undefined, 'pro'],
      ['one the host writes and it does not know', 'basic', 'retired'],
    ] as const) {
      test(`a control that answers ${what} changes nothing`, async ({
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
        const last = page.locator('input[name="last"]')
        await expect(last).toBeVisible()
        await write(page, { plan: given })
        await expect(page.getByText(`On ${given}`)).toBeVisible()

        await last.fill('x')
        await expect
          .poll(() => changes.map(({ name, value }) => [name, value]))
          .toEqual([['last', 'x']])
        await expect(page.getByText(`On ${given}`)).toBeVisible()
      })
    }

    test('a control that answers its default or what a rule writes changes nothing', async ({
      page,
    }) => {
      const changes = captureValueChanges(page)
      const change = [{ action: 'value', value: { plan: 'pro' } }]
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
                  defaultValue: 'basic',
                  description: 'On {value}',
                },
                {
                  label: 'Last',
                  name: 'last',
                  type: 'input/text',
                  event: { change },
                },
              ],
            },
          ],
        })
      )
      await page.goto('/reactive')
      await expect(page.getByText('On basic')).toBeVisible()
      const last = page.locator('input[name="last"]')
      await last.fill('x')
      await expect(page.getByText('On pro')).toBeVisible()

      await last.fill('xy')
      await expect
        .poll(() => changes.map(({ name, value }) => [name, value]))
        .toEqual([
          ['last', 'x'],
          ['plan', 'pro'],
          ['last', 'xy'],
        ])
    })

    // Drawn with the value, the control corrects it before the form has kept it,
    // and the form keeps the correction, whether there is a host to tell or not.
    for (const listens of [true, false]) {
      const who = listens ? 'a host that listens' : 'one that does not'

      test(`what a control corrects as it takes a value in stays, with ${who}`, async ({
        page,
      }) => {
        await inject(
          page,
          JSON.stringify({
            host: { listens },
            sections: [
              {
                fields: ['opened', 'written'].map((name) => ({
                  description: `${name}: {value}.`,
                  label: name,
                  name,
                  type: 'input/expression',
                })),
              },
            ],
            value: { opened: ' Hello ' },
          })
        )
        await page.goto('/reactive')
        await expect(page.getByText('opened: Hello.')).toBeVisible()

        await write(page, { written: ' Bye ' })
        await expect(page.getByText('written: Bye.')).toBeVisible()
      })
    }

    // An editor reports what is written in it whoever wrote it, and can do it
    // once its effects have run.
    test('an editor that reports later on what was written in it changes nothing', async ({
      page,
    }) => {
      const changes = captureValueChanges(page)
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                { label: 'Note', name: 'note', type: 'input/expression' },
                { label: 'Last', name: 'last', type: 'input/text' },
              ],
            },
          ],
          value: { note: 'Hello' },
        })
      )
      await page.goto('/reactive')
      const note = page.getByRole('textbox', { name: 'Note' })
      await expect(note).toHaveText('Hello')
      await note.dispatchEvent('input')
      await write(page, { note: 'Bye' })
      await expect(note).toHaveText('Bye')
      await note.dispatchEvent('input')

      await page.locator('input[name="last"]').fill('x')
      await note.fill('Mine')
      await expect
        .poll(() => changes.map(({ name, value }) => [name, value]))
        .toEqual([
          ['last', 'x'],
          ['note', 'Mine'],
        ])
    })

    // Audit BUG-DV21: only what the host writes is waited for once the effects
    // of the control have run. Drop .fail once fixed.
    test.fail(
      'an editor that reports later on what a rule wrote in it changes nothing',
      async ({ page }) => {
        const changes = captureValueChanges(page)
        const change = [{ action: 'value', value: { note: 'Bye' } }]
        await inject(
          page,
          JSON.stringify({
            sections: [
              {
                fields: [
                  { label: 'Note', name: 'note', type: 'input/expression' },
                  {
                    label: 'Last',
                    name: 'last',
                    type: 'input/text',
                    event: { change },
                  },
                ],
              },
            ],
          })
        )
        await page.goto('/reactive')
        const last = page.locator('input[name="last"]')
        const note = page.getByRole('textbox', { name: 'Note' })
        await last.fill('x')
        await expect(note).toHaveText('Bye')
        await note.dispatchEvent('input')

        await last.fill('xy')
        await expect.poll(() => changes.at(-1)?.value).toBe('xy')
        expect(changes.map(({ name, value }) => [name, value])).toEqual([
          ['last', 'x'],
          ['note', 'Bye'],
          ['last', 'xy'],
        ])
      }
    )
  }
)
