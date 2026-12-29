import { expect, test } from '@playwright/test'
import { captureValueChanges } from './support/value-changes'
import { holdCode, openHydrated } from './support/hydrated'

// A form a server draws is on screen before the page's code arrives, so somebody
// can be in it before it is ready for them. Whatever they did has to be theirs
// once the form is alive: held by it, told to the host as a person's change, and
// still there however many times a field is drawn again.

const INVALID = 'Enter an email'

const CONTACT = {
  sections: [
    {
      fields: [
        { label: 'Name', name: 'name', type: 'input/text', required: true },
        {
          label: 'Email',
          name: 'email',
          type: 'input/email',
          required: true,
          validation: { email: INVALID },
        },
      ],
    },
  ],
}

const OPTIONS = [
  { label: 'One', value: 'one' },
  { label: 'Two', value: 'two' },
]

// `other` shows the second field.
const REASON = {
  sections: [
    {
      fields: [
        {
          label: 'Reason',
          name: 'reason',
          type: 'input/text',
          event: {
            change: [
              {
                action: 'state',
                target: 'detail',
                state: { hidden: false },
                when: 'other',
              },
            ],
          },
        },
        { label: 'Detail', name: 'detail', type: 'input/text', hidden: true },
      ],
    },
  ],
}

const GUESTS = {
  name: 'guests',
  type: 'list',
  fields: [{ label: 'Guest', name: 'guest', type: 'input/text' }],
}

test.describe('What is done as a form opens', { tag: ['@e2e'] }, () => {
  test('stays when a field is left with an error', async ({ page }) => {
    const changes = captureValueChanges(page)
    const letCodeIn = await holdCode(page)
    await openHydrated(page, CONTACT)

    const name = page.getByLabel('Name')
    const email = page.getByLabel('Email')
    await name.pressSequentially('Ana')
    await email.pressSequentially('ana@')
    await letCodeIn()
    await email.blur()

    await expect(page.getByText(INVALID)).toBeVisible()
    await expect(name).toHaveValue('Ana')
    await expect(email).toHaveValue('ana@')
    await expect
      .poll(() => changes)
      .toMatchObject([
        { name: 'name', source: 'user', value: 'Ana' },
        { name: 'email', source: 'user', value: 'ana@' },
      ])
  })

  test('stays when the form was sent with an error', async ({ page }) => {
    const letCodeIn = await holdCode(page)
    const [section] = CONTACT.sections
    await openHydrated(page, {
      sections: [
        {
          fields: [
            {
              label: 'Country',
              name: 'country',
              type: 'select/native',
              placeholder: 'Pick one',
              source: OPTIONS,
              event: { change: [{ action: 'value', value: { news: true } }] },
            },
            {
              label: 'Plan',
              name: 'plan',
              type: 'radio/native',
              source: OPTIONS,
            },
            { label: 'Terms', name: 'terms', type: 'checkbox/native' },
            { label: 'News', name: 'news', type: 'checkbox' },
            ...section.fields,
          ],
        },
      ],
    })

    await page.getByLabel('Country').selectOption('two')
    await page.getByLabel('Two').press('Space')
    await page.getByLabel('Terms').press('Space')
    await page.getByLabel('Name').fill('Ana')
    await page.getByLabel('Email').fill('ana@')
    await page.getByLabel('Email').press('Enter')
    await letCodeIn()

    await expect(
      page.getByText('There were validation errors submitting the form.')
    ).toBeVisible()
    await expect(page.getByLabel('Country')).toHaveValue('two')
    await expect(page.getByLabel('Two')).toBeChecked()
    await expect(page.getByLabel('Terms')).toBeChecked()
    // Ticked by the country's rule, not by hand.
    await expect(page.getByLabel('News')).toBeChecked()
    await expect(page.getByLabel('Name')).toHaveValue('Ana')
    await expect(page.getByLabel('Email')).toHaveValue('ana@')

    // Only the reset that came with that submit is stopped.
    await page.locator('form').evaluate((form: HTMLFormElement) => form.reset())
    await expect(page.getByLabel('Terms')).not.toBeChecked()
  })

  test('is what the form sends when it was sent by then', async ({ page }) => {
    const letCodeIn = await holdCode(page)
    await openHydrated(page, { ...CONTACT, host: { clearOnSuccess: true } })

    await page.getByLabel('Name').fill('Ana')
    await page.getByLabel('Email').fill('ana@example.com')
    await page.getByLabel('Email').press('Enter')
    await letCodeIn()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(page.locator('pre code')).toContainText(
      JSON.stringify({ name: 'Ana', email: 'ana@example.com' }, null, 2)
    )
    // It starts over, as after any other submit.
    await expect(page.getByLabel('Name')).toHaveValue('')
    await expect(page.getByLabel('Email')).toHaveValue('')
  })

  test('is what a rule reads', async ({ page }) => {
    const letCodeIn = await holdCode(page)
    await openHydrated(page, REASON)

    await page.getByLabel('Reason').pressSequentially('other')
    await letCodeIn()

    await expect(page.getByLabel('Detail')).toBeVisible()
  })

  test('stays when a rule writes there as the form opens', async ({ page }) => {
    const changes = captureValueChanges(page)
    const letCodeIn = await holdCode(page)
    await openHydrated(page, {
      sections: [
        {
          fields: [
            {
              label: 'Country',
              name: 'country',
              type: 'input/text',
              event: {
                change: [
                  {
                    action: 'value',
                    value: { currency: 'COP', language: 'Spanish' },
                  },
                ],
              },
            },
            { label: 'Currency', name: 'currency', type: 'input/text' },
            { label: 'Language', name: 'language', type: 'input/text' },
          ],
        },
      ],
      value: { country: 'Colombia' },
    })

    await page.getByLabel('Currency').fill('USD')
    await letCodeIn()

    // The rule writes where nobody typed, and only there.
    await expect
      .poll(() => changes)
      .toMatchObject([
        { name: 'currency', source: 'user', value: 'USD' },
        { name: 'language', source: 'event', value: 'Spanish' },
      ])
    await expect(page.getByLabel('Currency')).toHaveValue('USD')
  })

  test('goes to the row it was typed in', async ({ page }) => {
    const changes = captureValueChanges(page)
    const letCodeIn = await holdCode(page)
    await openHydrated(page, {
      sections: [{ fields: [GUESTS] }],
      value: { guests: [{ guest: 'Ana' }, { guest: 'Luis' }] },
    })

    const guests = page.getByRole('textbox', { name: 'Guest' })
    await guests.nth(1).fill('Luisa')
    await letCodeIn()

    await expect
      .poll(() => changes)
      .toMatchObject([
        { name: 'guests.1.guest', source: 'user', value: 'Luisa' },
      ])
    await expect(guests.nth(0)).toHaveValue('Ana')
    await expect(guests.nth(1)).toHaveValue('Luisa')
  })

  test('is transformed as it is when typed later', async ({ page }) => {
    const letCodeIn = await holdCode(page)
    await openHydrated(page, {
      sections: [
        {
          fields: [
            {
              label: 'Code',
              name: 'code',
              type: 'input/text',
              advanced: { transform: 'uppercase' },
            },
          ],
        },
      ],
    })

    await page.getByLabel('Code').pressSequentially('ab')
    await letCodeIn()

    await expect(page.getByLabel('Code')).toHaveValue('AB')
  })

  test('can be emptying a field', async ({ page }) => {
    const changes = captureValueChanges(page)
    const letCodeIn = await holdCode(page)
    await openHydrated(page, {
      sections: [
        {
          fields: [
            {
              label: 'Nickname',
              name: 'nickname',
              type: 'input/text',
              defaultValue: 'guest',
            },
          ],
        },
      ],
    })

    await page.getByLabel('Nickname').fill('')
    await letCodeIn()

    await expect
      .poll(() => changes)
      .toMatchObject([{ name: 'nickname', source: 'user', value: '' }])
    await expect(page.getByLabel('Nickname')).toHaveValue('')
  })

  test('counts in the browser’s own controls', async ({ page }) => {
    const changes = captureValueChanges(page)
    const letCodeIn = await holdCode(page)
    await openHydrated(page, {
      sections: [
        {
          fields: [
            {
              label: 'Country',
              name: 'country',
              type: 'select/native',
              source: OPTIONS,
            },
            {
              label: 'Plan',
              name: 'plan',
              type: 'radio/native',
              source: OPTIONS,
            },
            {
              label: 'Colors',
              name: 'colors',
              type: 'chips/native',
              source: OPTIONS,
            },
            { label: 'Message', name: 'message', type: 'textarea' },
            // Named as the method that puts a form back, which it hides.
            { label: 'Terms', name: 'reset', type: 'checkbox/native' },
          ],
        },
      ],
      value: { colors: ['one'], country: 'one', plan: 'one', reset: true },
    })

    await page.getByLabel('Country').selectOption('two')
    // By key: WebKit draws no frame while the code is held, and a click waits
    // for one.
    await page.getByLabel('Two').press('Space')
    await page.getByLabel('Colors').selectOption(['two'])
    await page.getByLabel('Message').fill('Hello')
    await page.getByLabel('Terms').press('Space')
    await letCodeIn()

    await expect
      .poll(() => changes)
      .toMatchObject([
        { name: 'country', source: 'user', value: 'two' },
        { name: 'plan', source: 'user', value: 'two' },
        { name: 'colors', source: 'user', value: ['two'] },
        { name: 'message', source: 'user', value: 'Hello' },
        { name: 'reset', source: 'user', value: false },
      ])
  })

  test('counts when the browser puts it back', async ({ page }) => {
    await openHydrated(page, {
      sections: [
        { fields: [{ label: 'Message', name: 'message', type: 'textarea' }] },
      ],
    })
    await page.getByLabel('Message').fill('Hello')
    await page.goto('/server')

    const changes = captureValueChanges(page)
    const letCodeIn = await holdCode(page)
    await page.goBack({ waitUntil: 'domcontentloaded' })
    await expect(page.getByLabel('Message')).toHaveValue('Hello')
    await letCodeIn()

    await expect
      .poll(() => changes)
      .toMatchObject([{ name: 'message', source: 'user', value: 'Hello' }])
  })

  test('is nothing when nobody touched the form', async ({ page }) => {
    const changes = captureValueChanges(page)
    // A box of one line drops the line break it is opened on, and a select
    // with nothing to say so shows its first option. Neither is anybody's.
    await openHydrated(page, {
      sections: [
        {
          fields: [
            { label: 'Address', name: 'address', type: 'input/text' },
            {
              label: 'Country',
              name: 'country',
              type: 'select/native',
              source: OPTIONS,
            },
            { label: 'Name', name: 'name', type: 'input/text' },
          ],
        },
      ],
      value: { address: 'Street 1\nFloor 2' },
    })

    // The first thing told is what is typed now, with the form alive.
    await page.waitForFunction(() => '__lunaTools' in window)
    await page.getByLabel('Name').fill('Ana')
    await expect
      .poll(() => changes)
      .toMatchObject([{ name: 'name', source: 'user', value: 'Ana' }])
  })
})
