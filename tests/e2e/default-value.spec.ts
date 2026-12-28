import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { swap } from './support/render-counters'

/** A form of the given fields, as the editor's JSON holds it. */
function formOf(...fields: object[]) {
  return { sections: [{ fields }] }
}

async function open(page: Page, ...fields: object[]) {
  await inject(page, JSON.stringify(formOf(...fields)))
  await page.goto('')
}

async function submit(page: Page) {
  await page.getByRole('button', { name: 'Submit', exact: true }).click()
}

/** What the form sends, once it has said it sent it. */
async function submitted(page: Page): Promise<Record<string, unknown>> {
  await submit(page)
  await expect(page.getByText('Form submitted successfully')).toBeVisible()
  return JSON.parse((await page.locator('pre code').textContent()) ?? '')
}

test.describe('Field defaultValue', { tag: ['@e2e'] }, () => {
  test('should render text input with schema defaultValue when props.value is absent', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [
          {
            "fields": [
              {
                "advanced": { "data": { "testid": "username" } },
                "defaultValue": "guest",
                "label": "Username",
                "name": "username",
                "type": "input/text"
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.getByTestId('username')).toHaveValue('guest')
  })

  test('should submit form with defaultValue when user does not interact', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [
          {
            "fields": [
              {
                "advanced": { "data": { "testid": "country" } },
                "defaultValue": "Colombia",
                "label": "Country",
                "name": "country",
                "type": "input/text",
                "required": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.getByTestId('country')).toHaveValue('Colombia')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(page.locator('pre code')).toContainText('"country"')
    await expect(page.locator('pre code')).toContainText('"Colombia"')
  })

  test('should let props.value override defaultValue', async ({ page }) => {
    await inject(
      page,
      `{
        "value": { "nickname": "Pedro" },
        "sections": [
          {
            "fields": [
              {
                "advanced": { "data": { "testid": "nickname" } },
                "defaultValue": "Juan",
                "label": "Nickname",
                "name": "nickname",
                "type": "input/text"
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.getByTestId('nickname')).toHaveValue('Pedro')
  })

  test('should preselect select option from defaultValue', async ({ page }) => {
    await inject(
      page,
      `{
        "sections": [
          {
            "fields": [
              {
                "defaultValue": "dni",
                "label": "Document Type",
                "name": "document_type",
                "type": "select",
                "source": [
                  { "label": "Passport", "value": "passport" },
                  { "label": "DNI", "value": "dni" }
                ]
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    // What this test is named after, asserted before the submit rather than
    // only through it. The form is drawn from localStorage, so nothing exists
    // until the client has run, and submitting first sends a form that has not
    // collected anything yet.
    await expect(page.getByRole('combobox')).toHaveText('DNI')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(page.locator('pre code')).toContainText('"document_type"')
    await expect(page.locator('pre code')).toContainText('"dni"')
  })

  test('should pre-check checkbox from defaultValue', async ({ page }) => {
    await inject(
      page,
      `{
        "sections": [
          {
            "fields": [
              {
                "defaultValue": true,
                "label": "Subscribe",
                "name": "subscribe",
                "type": "checkbox"
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(
      page.getByRole('checkbox', { name: 'Subscribe' })
    ).toBeChecked()
  })

  test('should render date input with formatted defaultValue', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [
          {
            "fields": [
              {
                "advanced": { "format": "MM/dd/yyyy" },
                "defaultValue": "01/15/2025",
                "label": "Start Date",
                "name": "start_date",
                "type": "input/date"
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="start_date"]')).toHaveValue(
      '01/15/2025'
    )
  })

  test('should trigger event.change from defaultValue and show conditional field', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [
          {
            "fields": [
              {
                "defaultValue": "passport",
                "label": "Document Type",
                "name": "document_type",
                "type": "select",
                "source": [
                  { "label": "Passport", "value": "passport" },
                  { "label": "DNI", "value": "dni" }
                ],
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "passport_number",
                      "state": { "hidden": false },
                      "when": "passport"
                    }
                  ]
                }
              },
              {
                "label": "Passport Number",
                "name": "passport_number",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="passport_number"]')).toBeVisible()
  })

  // A default is where a field starts, not what it holds whenever it is empty.
  // Emptying the field is an answer: the form shows it, checks it and sends it,
  // as it does for a field with no default left empty.
  for (const { defaultValue, extra, shown, type } of [
    { defaultValue: 'guest', shown: 'guest', type: 'input/text' },
    { defaultValue: 'me@site.com', shown: 'me@site.com', type: 'input/email' },
    { defaultValue: 5, shown: '5', type: 'input/number' },
    { defaultValue: 'Hello', shown: 'Hello', type: 'textarea' },
    { defaultValue: '08:30', shown: '08:30:00', type: 'input/time' },
    {
      defaultValue: '2025-01-15',
      extra: { advanced: { format: 'MM/dd/yyyy' } },
      shown: '01/15/2025',
      type: 'input/date',
    },
  ]) {
    test(`should stay empty when a person empties it, ${type}`, async ({
      page,
    }) => {
      await open(
        page,
        { ...extra, defaultValue, label: 'Field', name: 'field', type },
        { ...extra, label: 'Twin', name: 'twin', type }
      )
      const field = page.locator('[name="field"]')
      await expect(field).toHaveValue(shown)

      await field.fill('')
      await expect(field).toHaveValue('')

      const { field: sent, twin } = await submitted(page)
      expect(sent).toEqual(twin)
    })
  }

  test('should ask for a required field a person emptied', async ({ page }) => {
    await open(page, {
      defaultValue: 'guest',
      label: 'Username',
      name: 'username',
      required: true,
      type: 'input/text',
    })
    const username = page.locator('input[name="username"]')
    await expect(username).toHaveValue('guest')

    await username.fill('')
    await submit(page)

    await expect(page.locator('[id="username-error"]')).toBeVisible()
    await expect(username).toHaveValue('')
  })

  test('should come back when the form starts over', async ({ page }) => {
    await open(page, {
      defaultValue: 'guest',
      label: 'Username',
      name: 'username',
      type: 'input/text',
    })
    const username = page.locator('input[name="username"]')
    await expect(username).toHaveValue('guest')

    await username.fill('')
    await expect(username).toHaveValue('')
    await submit(page)

    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(username).toHaveValue('guest')
  })

  // The same for a rule: what it empties is empty on screen, whether the host
  // hands that back or leaves the form to hold it, and whether the field was on
  // screen when the rule wrote it or is shown by it. So does what it fills.
  for (const route of ['/', '/reactive']) {
    for (const { hidden, option, shown, title } of [
      {
        hidden: false,
        option: 'Without prefix',
        shown: '',
        title: 'stay empty when a rule empties it, on screen',
      },
      {
        hidden: true,
        option: 'Without prefix',
        shown: '',
        title: 'stay empty when a rule empties it, as it shows it',
      },
      {
        hidden: true,
        option: 'With prefix',
        shown: 'AB',
        title: 'give way to what a rule writes, as it shows it',
      },
    ]) {
      test(`should ${title}, in ${route}`, async ({ page }) => {
        await inject(
          page,
          JSON.stringify(
            formOf(
              {
                event: {
                  change: [
                    { action: 'value', value: { prefix: '{prefix}' } },
                    {
                      action: 'state',
                      state: { hidden: false },
                      target: 'prefix',
                      when: ['none', 'some'],
                    },
                  ],
                },
                label: 'Kind',
                name: 'kind',
                source: [
                  { label: 'With prefix', prefix: 'AB', value: 'some' },
                  { label: 'Without prefix', prefix: '', value: 'none' },
                ],
                type: 'radio',
              },
              {
                defaultValue: 'XY',
                hidden,
                label: 'Prefix',
                name: 'prefix',
                type: 'input/text',
              },
              { label: 'Marker', name: 'marker', type: 'input/text' }
            )
          )
        )
        await page.goto(route)

        await page.getByRole('radio', { name: option }).click()
        const prefix = page.locator('input[name="prefix"]')
        await expect(prefix).toBeVisible()

        // Typed after the rule wrote, so whatever the host handed back for the
        // field has been read by the time this is on screen.
        await page.locator('input[name="marker"]').fill('done')
        await expect(prefix).toHaveValue(shown)
      })
    }
  }

  // Except a Yes/No, which reads an empty answer as its default: it shows the
  // answer it sends.
  test('should show the answer a Yes/No a rule empties is sent with', async ({
    page,
  }) => {
    await open(
      page,
      {
        event: { change: [{ action: 'value', value: { active: '{answer}' } }] },
        label: 'Kind',
        name: 'kind',
        source: [
          { answer: 'false', label: 'Off', value: 'off' },
          { answer: '', label: 'Unknown', value: 'unknown' },
        ],
        type: 'radio',
      },
      {
        defaultValue: 'true',
        label: 'Active',
        name: 'active',
        type: 'select/active',
      }
    )
    const active = page.getByRole('combobox', { name: 'Active' })
    await expect(active).toHaveText('Yes')

    await page.getByRole('radio', { name: 'Off' }).click()
    await expect(active).toHaveText('No')
    await page.getByRole('radio', { name: 'Unknown' }).click()
    await expect(active).toHaveText('Yes')

    const { active: sent } = await submitted(page)
    expect(sent).toBe(true)
  })

  // A field that keeps its value through a hide comes back with what it held.
  // What it started from, a default or the host's value, is no part of it.
  for (const { extra, typed, value, what } of [
    {
      extra: { defaultValue: 'Ana' },
      typed: 'John',
      what: 'what was typed over a default',
    },
    {
      extra: { defaultValue: 'Ana' },
      typed: '',
      what: 'a field left empty',
    },
    {
      typed: 'John',
      value: { alias: 'Ana' },
      what: "what was typed over the host's value",
    },
    {
      extra: { defaultValue: 'John' },
      typed: 'John',
      value: { alias: 'Ana' },
      what: "the default typed over the host's value",
    },
  ]) {
    test(`should not replace ${what} when a kept field is shown again`, async ({
      page,
    }) => {
      const form = formOf(
        {
          event: {
            change: [
              {
                action: 'state',
                state: { hidden: true },
                target: 'alias',
                when: 'anonymous',
              },
            ],
          },
          label: 'Mode',
          name: 'mode',
          source: [
            { label: 'Named', value: 'named' },
            { label: 'Anonymous', value: 'anonymous' },
          ],
          type: 'radio',
        },
        {
          ...extra,
          advanced: { keepValue: true },
          label: 'Alias',
          name: 'alias',
          type: 'input/text',
        }
      )
      const host = { listens: false }
      await inject(page, JSON.stringify({ ...form, host, value }))
      await page.goto('/reactive')
      const alias = page.locator('input[name="alias"]')
      await expect(alias).toHaveValue('Ana')
      await alias.fill(typed)

      await page.getByRole('radio', { name: 'Anonymous' }).click()
      await expect(alias).toBeHidden()
      await page.getByRole('radio', { name: 'Named' }).click()
      await expect(alias).toBeVisible()

      const { alias: sent } = await submitted(page)
      expect(sent).toBe(typed)
    })
  }

  // A definition built again carries its defaults again, each list of them a
  // new array. That is no reason to put them back over what was picked.
  test('should not replace what was picked when the definition is rebuilt', async ({
    page,
  }) => {
    const days = (label: string) => ({
      defaultValue: ['mon'],
      label,
      name: 'days',
      source: [
        { label: 'Monday', value: 'mon' },
        { label: 'Tuesday', value: 'tue' },
      ],
      type: 'chips',
    })
    await open(page, days('Before'))
    await expect(page.getByRole('group', { name: 'Before' })).toBeVisible()
    await page.getByRole('button', { name: 'Tuesday' }).click()

    await swap(page, formOf(days('After')))
    await expect(page.getByRole('group', { name: 'After' })).toBeVisible()

    const { days: sent } = await submitted(page)
    expect(sent).toEqual(['mon', 'tue'])
  })

  // One that brings another default gives it to a field nobody has touched, and
  // to no other.
  test('should follow a new default only while nobody has changed the field', async ({
    page,
  }) => {
    const fields = (defaultValue: string) =>
      ['untouched', 'typed', 'emptied'].map((name) => ({
        defaultValue,
        label: name,
        name,
        type: 'input/text',
      }))
    const field = (name: string) => page.locator(`input[name="${name}"]`)
    await open(page, ...fields('before'))
    await expect(field('emptied')).toHaveValue('before')
    await field('typed').fill('John')
    await field('emptied').fill('')

    await swap(page, formOf(...fields('after')))

    await expect(field('untouched')).toHaveValue('after')
    await expect(field('typed')).toHaveValue('John')
    await expect(field('emptied')).toHaveValue('')
  })
})
