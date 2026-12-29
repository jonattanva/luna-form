import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { swap } from './support/render-counters'
import { captureValueChanges } from './support/value-changes'

// A definition replaced without a remount -- the editor swapping its JSON, a
// host changing `sections` -- has to be the one the form validates, submits and
// applies, not the one each field had when it appeared. The field on screen
// always followed the new definition; what the submit checked and what an event
// read about its target did not.
//
// A placeholder marks each definition, and each test waits for it: "Initial"
// before the swap, so the first definition has rendered -- and registered --
// before it is replaced, and "Swapped" after it, so the new one has rendered
// before anything else happens. Swapping before the first render only hands the
// form the new definition from the start.
test.describe('Definition swap', { tag: ['@e2e'] }, () => {
  const form = (fields: object[]) => ({ sections: [{ fields }] })

  const email = (extra: object = {}) => ({
    name: 'email',
    label: 'Email',
    type: 'input/text',
    ...extra,
  })

  async function open(page: Page, definition: object, name: string) {
    await inject(page, JSON.stringify(definition))
    await page.goto('')
    await expect(page.locator(`[name="${name}"]`)).toHaveAttribute(
      'placeholder',
      'Initial'
    )
  }

  async function swapTo(page: Page, definition: object, name: string) {
    await swap(page, definition)
    await expect(page.locator(`[name="${name}"]`)).toHaveAttribute(
      'placeholder',
      'Swapped'
    )
  }

  async function submit(page: Page) {
    await page.getByRole('button', { name: 'Submit' }).click()
  }

  // What the submit decided, not what a field shows: a field checks its own
  // value against the schema it renders with as the value changes, so its
  // error can be on screen while the submit validates something older.
  async function expectSubmitHeldBack(page: Page) {
    await expect(
      page.getByText('There were validation errors submitting the form.')
    ).toBeVisible()
  }

  test('should require a field made required in place', async ({ page }) => {
    await open(page, form([email({ placeholder: 'Initial' })]), 'email')

    await swapTo(
      page,
      form([email({ required: true, placeholder: 'Swapped' })]),
      'email'
    )
    await expect(page.getByText('(Optional)')).toHaveCount(0)

    await submit(page)
    await expectSubmitHeldBack(page)
    await expect(page.locator('[id="email-error"]')).toBeVisible()
  })

  test('should not require a field made optional in place', async ({
    page,
  }) => {
    await open(
      page,
      form([email({ required: true, placeholder: 'Initial' })]),
      'email'
    )

    await swapTo(page, form([email({ placeholder: 'Swapped' })]), 'email')
    await expect(page.getByText('(Optional)')).toBeVisible()

    await submit(page)
    await expect(page.getByText('Form submitted successfully')).toBeVisible()
  })

  // A new definition registers the field again, and that is all it does: what
  // takes a field out, and its value with it, is the field going, not its
  // definition changing.
  test('should keep what was typed through a swap', async ({ page }) => {
    await open(page, form([email({ placeholder: 'Initial' })]), 'email')
    await page.locator('input[name="email"]').fill('kept@example.com')

    await swapTo(
      page,
      form([email({ required: true, placeholder: 'Swapped' })]),
      'email'
    )
    await expect(page.locator('input[name="email"]')).toHaveValue(
      'kept@example.com'
    )

    await submit(page)
    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(page.locator('pre code')).toContainText(
      '"email": "kept@example.com"'
    )
  })

  test('should validate a field that becomes an email in place as one', async ({
    page,
  }) => {
    await open(page, form([email({ placeholder: 'Initial' })]), 'email')

    await swapTo(
      page,
      form([email({ type: 'input/email', placeholder: 'Swapped' })]),
      'email'
    )
    await page.locator('input[name="email"]').fill('abc')

    await submit(page)
    await expectSubmitHeldBack(page)
    await expect(page.locator('[id="email-error"]')).toBeVisible()
  })

  test('should check a pattern added in place', async ({ page }) => {
    await open(page, form([email({ placeholder: 'Initial' })]), 'email')

    await swapTo(
      page,
      form([
        email({
          placeholder: 'Swapped',
          validation: {
            pattern: { regex: '^[0-9]+$', message: 'Digits only' },
          },
        }),
      ]),
      'email'
    )
    await page.locator('input[name="email"]').fill('abc')

    await submit(page)
    await expectSubmitHeldBack(page)
    await expect(page.getByText('Digits only', { exact: true })).toBeVisible()
  })

  test('should require a field in a list row made required in place', async ({
    page,
  }) => {
    const items = (extra: object) =>
      form([
        {
          name: 'items',
          label: 'Items',
          type: 'list',
          fields: [
            { name: 'code', label: 'Code', type: 'input/text', ...extra },
          ],
        },
      ])

    await open(page, items({ placeholder: 'Initial' }), 'items.0.code')

    await swapTo(
      page,
      items({ required: true, placeholder: 'Swapped' }),
      'items.0.code'
    )

    await submit(page)
    await expectSubmitHeldBack(page)
    await expect(page.locator('[id="items.0.code-error"]')).toBeVisible()
  })

  test('should transform an auto-filled value the way its target now declares', async ({
    page,
  }) => {
    const source = {
      name: 'source',
      label: 'Source',
      type: 'input/text',
      event: {
        change: [{ action: 'value', value: { 'field/target': '{value}' } }],
      },
    }
    const target = (extra: object) => ({
      name: 'target',
      label: 'Target',
      type: 'input/text',
      ...extra,
    })

    await open(
      page,
      form([source, target({ placeholder: 'Initial' })]),
      'target'
    )

    await swapTo(
      page,
      form([
        source,
        target({
          placeholder: 'Swapped',
          advanced: { transform: 'uppercase' },
        }),
      ]),
      'target'
    )
    await page.locator('input[name="source"]').fill('abc')

    await expect(page.locator('input[name="target"]')).toHaveValue('ABC')
  })

  // Opening a form says nothing of what its rules hide. A new definition is the
  // host's doing, and what it hides is gone from there too.
  test('should say what the default it brings hides, in a field a rule hid as the form opened', async ({
    page,
  }) => {
    const changes = captureValueChanges(page)
    const rule = (when: string, target: string, hidden: boolean) => ({
      change: [{ action: 'state', target, state: { hidden }, when }],
    })
    const text = (name: string, extra: object) => ({
      name,
      label: name,
      type: 'input/text',
      ...extra,
    })
    const sized = (defaultValue: string) => ({
      ...form([
        text('note', {}),
        text('size', { defaultValue, event: rule('L', 'note', true) }),
        text('hides', { event: rule('x', 'size', true) }),
        text('shows', { event: rule('x', 'size', false) }),
      ]),
      value: { hides: 'x', note: 'Ironed', shows: 'x' },
    })
    await inject(page, JSON.stringify(sized('M')))
    await page.goto('/reactive')
    await expect(page.locator('input[name="size"]')).toHaveValue('M')
    await expect(page.locator('input[name="note"]')).toHaveValue('Ironed')

    await swap(page, sized('L'))

    await expect(page.locator('input[name="size"]')).toHaveValue('L')
    await expect(page.locator('input[name="note"]')).toHaveCount(0)
    await expect
      .poll(() => changes.map(({ name, value }) => [name, value]))
      .toEqual([['note', undefined]])
  })

  // A definition that puts another list where one was must not hand the new
  // one the rows of the old. `SlotBase` keyed its slots by position, so React
  // reused the instance and everything `useFieldList` keeps in state came with
  // it: the rows, the counter that hands out their ids, and which of them are
  // open. A list only initialises that state when it mounts.
  test('should start a list swapped for another with its own rows', async ({
    page,
  }) => {
    const list = (name: string, rows: number, placeholder: string) => ({
      value: {
        [name]: Array.from({ length: rows }, (_, index) => ({
          v: String(index),
        })),
      },
      sections: [
        {
          fields: [
            {
              name,
              label: name,
              type: 'list',
              fields: [
                { name: 'v', label: 'V', type: 'input/text', placeholder },
              ],
            },
          ],
        },
      ],
    })

    await inject(page, JSON.stringify(list('alpha', 3, 'Initial')))
    await page.goto('')
    await expect(page.locator('input[name^="alpha."]')).toHaveCount(3)

    await swap(page, list('beta', 1, 'Swapped'))

    await expect(page.locator('input[name^="beta."]')).toHaveCount(1)
  })

  // A list in a row, with these rows and whatever else its definition says.
  const withParts = (parts: object[], extra: object = {}) => ({
    ...form([
      {
        name: 'groups',
        label: 'Groups',
        type: 'list',
        fields: [
          { name: 'title', label: 'Title', type: 'input/text' },
          {
            name: 'parts',
            label: 'Parts',
            type: 'list',
            advanced: { action: 'Add part' },
            fields: [
              { name: 'kind', label: 'Kind', type: 'input/text' },
              { name: 'note', label: 'Note', type: 'input/text' },
            ],
            ...extra,
          },
        ],
      },
    ]),
    value: { groups: [{ parts, title: 'Pets' }] },
  })

  const partsOf = (page: Page, name: string) =>
    page.locator(`input[name^="groups.0.parts."][name$=".${name}"]`)

  // The fields of a row keep what they hold when a definition leaves them out,
  // so a list in a row has to come back with the rows it had: this form was
  // handed its `value` once, and that knows nothing of the row added since.
  test('should bring back the row added to a list the definition had left out', async ({
    page,
  }) => {
    const kinds = partsOf(page, 'kind')
    const parts = [{ kind: 'dog' }]
    await inject(page, JSON.stringify(withParts(parts)))
    await page.goto('')
    await expect(kinds).toHaveCount(1)
    await page.getByRole('button', { name: 'Add part' }).click()
    await kinds.nth(1).fill('cat')

    await swap(page, withParts(parts, { hidden: true }))
    await expect(kinds).toHaveCount(0)
    await swap(page, withParts(parts))

    await expect(kinds).toHaveCount(2)
    await expect(kinds.nth(0)).toHaveValue('dog')
    await expect(kinds.nth(1)).toHaveValue('cat')
  })

  // Nor does it know of the one removed, and each row left has moved up to the
  // place that value has something else in.
  test('should keep the removed row out of a list the definition had left out', async ({
    page,
  }) => {
    const kinds = partsOf(page, 'kind')
    const notes = partsOf(page, 'note')
    const parts = [
      { kind: 'dog', note: 'Barks' },
      { kind: 'cat' },
      { kind: 'cow', note: 'Moos' },
    ]
    await inject(page, JSON.stringify(withParts(parts)))
    await page.goto('')
    await expect(kinds).toHaveCount(3)
    await page.getByRole('button', { name: 'Remove Parts item 1' }).click()
    await expect(kinds).toHaveCount(2)

    await swap(page, withParts(parts, { hidden: true }))
    await expect(kinds).toHaveCount(0)
    await swap(page, withParts(parts))

    await expect(kinds).toHaveCount(2)
    await expect(kinds.nth(0)).toHaveValue('cat')
    await expect(notes.nth(0)).toHaveValue('')
    await expect(kinds.nth(1)).toHaveValue('cow')
    await expect(notes.nth(1)).toHaveValue('Moos')
  })

  // The rows that are left keep the ids they had, which are not their places any
  // more: read by them, the titles the host has now would be of other rows.
  test('should not head a row of a list the definition had left out with the title of another', async ({
    page,
  }) => {
    const titled = (titles: string[], extra: object = {}) => ({
      ...withParts([], {
        advanced: { action: 'Add part', preview: { label: 'title' } },
        ...extra,
      }),
      host: { nested: true },
      value: { groups: [{ parts: titles.map((title) => ({ title })) }] },
    })
    const heads = page
      .locator('[data-slot="list-item-card"]')
      .locator('[data-slot="list-item-card"] button[aria-expanded]')
    await inject(page, JSON.stringify(titled(['Dog', 'Cat', 'Cow'])))
    await page.goto('/reactive')
    await expect(heads).toHaveText(['Dog', 'Cat', 'Cow'])
    await page.getByRole('button', { name: 'Remove Dog' }).click()
    await expect(heads).toHaveCount(2)

    await swap(page, titled(['Cat', 'Cow'], { hidden: true }))
    await expect(heads).toHaveCount(0)
    await swap(page, titled(['Cat', 'Cow']))
    await expect(heads).toHaveText(['Cat', 'Cow'])

    // Reported again, the rows go without their titles.
    await page.getByRole('button', { name: 'Add part' }).click()
    await expect(heads).toHaveText(['Parts 1', 'Parts 2', 'Parts 3'])
  })
})
