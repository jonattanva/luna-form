import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

// A `value` rule that writes into a field with rules of its own runs them, as a
// change of that field would, whatever the field held before: picking a
// template sets the kind, and a hidden kind hides the body and empties it, the
// first time and every time after. A chain that comes back to a field it went
// through writes it and stops there.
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

const KINDS = [
  { label: 'Shown', value: 'shown' },
  { label: 'Hidden', value: 'hidden' },
]

type Definition = { sections: [{ fields: Array<Record<string, unknown>> }] }

// The same template and kind, with a kind whose own rule writes the label of
// what it holds into a summary.
const LABELLED: Definition = {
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
          source: KINDS,
          event: {
            change: [{ action: 'value', value: { summary: '{label}' } }],
          },
        },
        { label: 'Summary', name: 'summary', type: 'input/text' },
      ],
    },
  ],
}

function withKind(
  definition: Definition,
  change: (kind: Record<string, unknown>) => Record<string, unknown>
): Definition {
  const fields = definition.sections[0].fields.map((field) =>
    field.name === 'kind' ? change(field) : field
  )
  return { sections: [{ fields }] }
}

// A row whose kind hides its detail, rewritten by a preset that only acts.
const ROWS = {
  sections: [
    {
      fields: [
        {
          label: 'Preset',
          name: 'preset',
          type: 'select',
          advanced: { transient: true },
          source: [
            {
              label: 'Hidden row',
              value: 'hidden',
              rows: [{ kind: 'hidden', detail: 'D0' }],
            },
          ],
          event: { change: [{ action: 'value', value: { items: '{rows}' } }] },
        },
        {
          label: 'Items',
          name: 'items',
          type: 'list',
          advanced: { length: { min: 1 } },
          fields: [
            {
              label: 'Kind',
              name: 'kind',
              type: 'select',
              source: KINDS,
              event: {
                change: [
                  {
                    action: 'state',
                    target: 'items/detail',
                    state: { hidden: true },
                    when: 'hidden',
                  },
                ],
              },
            },
            { label: 'Detail', name: 'detail', type: 'input/text' },
          ],
        },
      ],
    },
  ],
}

// Two fields that write each other: a writes its value and a 1 into b, and b
// its value and a 2 into a.
const CYCLE = {
  sections: [
    {
      fields: [
        {
          label: 'A',
          name: 'a',
          type: 'input/text',
          event: { change: [{ action: 'value', value: { b: '{value}1' } }] },
        },
        {
          label: 'B',
          name: 'b',
          type: 'input/text',
          event: { change: [{ action: 'value', value: { a: '{value}2' } }] },
        },
      ],
    },
  ],
}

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

    test('runs the kind rules when the template sets a kind chosen by hand', async ({
      page,
    }) => {
      await openWithBody(page)
      await choose(page, 'Kind', 'Shown')

      await choose(page, 'Template', 'Without body')

      await expect(select(page, 'Kind')).toContainText('Hidden')
      await expect(body(page)).toBeHidden()
      await expect(await submit(page)).not.toContainText('"body"')
    })

    test('runs the value rules of the field it writes, as a pick would', async ({
      page,
    }) => {
      await inject(page, JSON.stringify(LABELLED))
      await page.goto('/reactive')
      await choose(page, 'Kind', 'Shown')
      await expect(page.locator('input[name="summary"]')).toHaveValue('Shown')

      await choose(page, 'Template', 'Without body')

      await expect(page.locator('input[name="summary"]')).toHaveValue('Hidden')
    })

    test('waits for the options of the select it writes before its rules run', async ({
      page,
    }) => {
      let answer = () => {}
      const answered = new Promise<void>((resolve) => {
        answer = resolve
      })
      await page.route('**/api/kinds*', async (route) => {
        await answered
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(KINDS),
        })
      })
      await inject(
        page,
        JSON.stringify(
          withKind(LABELLED, (kind) => ({
            ...kind,
            source: { url: '/api/kinds' },
          }))
        )
      )
      await page.goto('/reactive')

      await choose(page, 'Template', 'Without body')
      answer()

      await expect(page.locator('input[name="summary"]')).toHaveValue('Hidden')
    })

    test('runs the rules of a row it rewrites', async ({ page }) => {
      await inject(page, JSON.stringify(ROWS))
      await page.goto('/reactive')
      await choose(page, 'Kind', 'Shown')
      await page.locator('input[name="items.0.detail"]').fill('D0')

      await choose(page, 'Preset', 'Hidden row')

      await expect(select(page, 'Kind')).toContainText('Hidden')
      await expect(page.locator('input[name="items.0.detail"]')).toBeHidden()
    })

    test('stops a chain that comes back to a field it went through', async ({
      page,
    }) => {
      await inject(page, JSON.stringify(CYCLE))
      await page.goto('/reactive')

      await page.locator('input[name="a"]').fill('x')
      await page.locator('input[name="a"]').blur()

      await expect(page.locator('input[name="b"]')).toHaveValue('x1')
      await expect(page.locator('input[name="a"]')).toHaveValue('x12')
      const payload = await submit(page)
      await expect(payload).toContainText('"a": "x12"')
      await expect(payload).toContainText('"b": "x1"')
    })
  }
)
