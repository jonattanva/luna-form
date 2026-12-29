import { expect, test, type ConsoleMessage, type Page } from '@playwright/test'
import { inject } from './support/inject'

type ValueChange = { name: string; value: unknown }

// Controlled <Form> with a multi-field (collapsible) list hydrated from `value`
// with three items. The cards are forced collapsed (`advanced.collapsed: true`)
// so their leaf inputs live inside <Activity mode="hidden"> and never hydrate the
// flat value atom -- this is the precondition for the positional-fallback path in
// `computeListValue`. `preview.label` exposes each item's `label` in the collapsed
// card header so we can read it without expanding.
const HYDRATED_LIST = `{
  "value": {
    "field": [
      { "label": "First Name", "name": "first_name", "required": true,  "type": "text",  "example": "Jane" },
      { "label": "Email",      "name": "email",      "required": true,  "type": "email", "example": "jane@example.com" },
      { "label": "Phone",      "name": "phone",      "required": false, "type": "tel",   "example": "555-1234" }
    ]
  },
  "sections": [
    {
      "title": "Field",
      "fields": [
        {
          "label": "Field",
          "name": "field",
          "type": "list",
          "advanced": {
            "action": "Add field",
            "length": { "min": 1 },
            "collapsed": true,
            "preview": { "label": "label" }
          },
          "fields": [
            { "label": "Label",    "name": "label",    "type": "input/text" },
            { "label": "Name",     "name": "name",     "type": "input/text" },
            { "label": "Required", "name": "required", "type": "checkbox" },
            { "label": "Type",     "name": "type",     "type": "input/text" },
            { "label": "Example",  "name": "example",  "type": "input/text" }
          ]
        }
      ]
    }
  ]
}`

// A dog's note is not asked for.
function petsOf(pets: Array<Record<string, unknown>>) {
  return {
    value: { pets },
    sections: [
      {
        fields: [
          {
            label: 'Pets',
            name: 'pets',
            type: 'list',
            fields: [
              {
                label: 'Kind',
                name: 'kind',
                type: 'input/text',
                event: {
                  change: [
                    {
                      action: 'state',
                      target: 'pets/note',
                      state: { hidden: true },
                      when: 'dog',
                    },
                  ],
                },
              },
              { label: 'Note', name: 'note', type: 'input/text' },
            ],
          },
        ],
      },
    ],
  }
}

const BLANK_KEPT_BLANK = [
  { route: '/', title: 'when the form holds its own values' },
  {
    host: { nested: true },
    route: '/reactive',
    title: 'when the host stores only what is filled in',
  },
  {
    host: { holdEcho: true },
    route: '/reactive',
    title: 'while the host has not answered',
  },
]

function captureValueChanges(page: Page): ValueChange[] {
  const events: ValueChange[] = []
  page.on('console', (msg: ConsoleMessage) => {
    if (!msg.text().startsWith('Form values changed:')) {
      return
    }
    const arg = msg.args()[1]
    if (!arg) {
      return
    }
    arg
      .jsonValue()
      .then((value) => {
        events.push(value as ValueChange)
      })
      .catch(() => {})
  })
  return events
}

// The names a consumer has the fields of a row of `HYDRATED_LIST` under.
function leavesOf(position: number) {
  const leaves = ['label', 'name', 'required', 'type', 'example']
  return leaves.map((leaf) => `field.${position}.${leaf}`)
}

function lastEventFor(
  events: ValueChange[],
  name: string
): ValueChange | undefined {
  for (let i = events.length - 1; i >= 0; i--) {
    if (events[i]?.name === name) {
      return events[i]
    }
  }
  return undefined
}

test.describe(
  'List removal of a non-last hydrated item',
  { tag: ['@e2e'] },
  () => {
    test('keeps the trailing item value after removing the middle one', async ({
      page,
    }) => {
      await inject(page, HYDRATED_LIST)
      await page.goto('/reactive')

      const cards = page.locator('[data-slot="list-item-card"]')

      // Three hydrated, collapsed cards: First Name, Email, Phone.
      await expect(cards).toHaveCount(3)
      await expect(cards.nth(0)).toContainText('First Name')
      await expect(cards.nth(1)).toContainText('Email')
      await expect(cards.nth(2)).toContainText('Phone')

      // Remove the middle item without editing anything.
      await page
        .getByRole('button', { name: 'Remove Email (Field item 2)' })
        .click()

      // Two cards remain: the survivors must still be First Name and Phone.
      await expect(cards).toHaveCount(2)
      await expect(cards.nth(0)).toContainText('First Name')
      // BUG: the trailing survivor (stable id 2) reads `field.2.label` against the
      // re-passed, compacted 2-element array, so its label resolves to undefined
      // and the header falls back to the placeholder "Field 2" instead of "Phone".
      await expect(cards.nth(1)).toContainText('Phone')
    })

    test('expanded trailing survivor keeps its hydrated inputs', async ({
      page,
    }) => {
      await inject(page, HYDRATED_LIST)
      await page.goto('/reactive')

      await page
        .getByRole('button', { name: 'Remove Email (Field item 2)' })
        .click()

      // The trailing survivor stays keyed by stable id 2 (survivors are [0, 2])
      // while its inputs are named by its position, `field.1.*`. Expanding
      // re-hydrates from the parent value, which is now the compacted
      // [First Name, Phone] array -> `field.2.*` is undefined -> inputs render
      // empty.
      await page.getByRole('button', { name: 'Expand Phone (Field 2)' }).click()

      await expect(page.locator('input[name="field.1.label"]')).toHaveValue(
        'Phone'
      )
      await expect(page.locator('input[name="field.1.name"]')).toHaveValue(
        'phone'
      )
    })

    test('onValueChange emits the 1st and 3rd originals (not the deleted 2nd)', async ({
      page,
    }) => {
      await inject(page, HYDRATED_LIST)
      const events = captureValueChanges(page)
      await page.goto('/reactive')

      await page
        .getByRole('button', { name: 'Remove Email (Field item 2)' })
        .click()

      await expect
        .poll(() => {
          const last = lastEventFor(events, 'field')
          return Array.isArray(last?.value)
            ? (last.value as Array<Record<string, unknown>>).map(
                (item) => item.label
              )
            : undefined
        })
        .toEqual(['First Name', 'Phone'])
    })

    // A host that keeps each report by its path, told of them after the list,
    // would build the last row again to say that it holds nothing.
    test('reports the names no row is left for, the list, and the rows that moved', async ({
      page,
    }) => {
      await inject(page, HYDRATED_LIST)
      const events = captureValueChanges(page)
      await page.goto('/reactive')

      await page
        .getByRole('button', { name: 'Remove Email (Field item 2)' })
        .click()

      await expect
        .poll(() => events.map(({ name }) => name))
        .toEqual([...leavesOf(2), 'field', ...leavesOf(1)])
    })

    // Removed again so that there is something to report after it.
    test('reports nothing but the list when a row is added', async ({
      page,
    }) => {
      await inject(page, HYDRATED_LIST)
      const events = captureValueChanges(page)
      await page.goto('/reactive')

      await page.getByRole('button', { name: 'Add field' }).click()
      await page
        .getByRole('button', { name: 'Remove Field 4 (Field item 4)' })
        .click()

      await expect
        .poll(() => events.map(({ name }) => name))
        .toEqual(['field', ...leavesOf(3), 'field'])
    })

    // The host hands `value` once and never again, so its record goes on
    // holding the removed row under the name the next one takes.
    test('sends the rows left when the form holds its own values', async ({
      page,
    }) => {
      await inject(page, HYDRATED_LIST)
      await page.goto('/')

      await page
        .getByRole('button', { name: 'Remove First Name (Field item 1)' })
        .click()

      const labels = page.locator('input[name$=".label"]')
      await expect(labels).toHaveCount(2)
      await expect(labels.nth(0)).toHaveValue('Email')
      await expect(labels.nth(1)).toHaveValue('Phone')

      await page.getByRole('button', { name: 'Submit' }).click()
      const sent = page.locator('pre code')
      await expect(sent).toContainText('"label": "Email"')
      await expect(sent).toContainText('"label": "Phone"')
      await expect(sent).not.toContainText('"label": "First Name"')
    })

    for (const { route, title, host } of BLANK_KEPT_BLANK) {
      test(`leaves blank what the next row had blank, ${title}`, async ({
        page,
      }) => {
        // Neither the row removed nor the one after it fills the blank.
        const pets = petsOf([
          { kind: 'dog' },
          { note: 'Sleeps' },
          { kind: 'cat', note: 'Purrs' },
        ])
        await inject(page, JSON.stringify({ ...pets, host }))
        await page.goto(route)
        const kind = page.locator('input[name="pets.0.kind"]')
        const note = page.locator('input[name="pets.0.note"]')
        await expect(note).toHaveCount(0)

        await page.getByRole('button', { name: 'Remove Pets item 1' }).click()
        await expect(note).toHaveValue('Sleeps')
        await expect(kind).toHaveValue('')

        // What is sent, by when a kind taken from the row removed would have
        // hidden the note.
        await page.getByRole('button', { name: 'Submit' }).click()
        const sent = page.locator('pre code')
        await expect(sent).toContainText('"note": "Sleeps"')
        await expect(sent).not.toContainText('dog')
      })
    }

    test('leaves blank what the next row had blank when a rule shows it', async ({
      page,
    }) => {
      const pets = petsOf([{ kind: 'cat', note: 'Sleeps' }, { kind: 'dog' }])
      await inject(page, JSON.stringify(pets))
      await page.goto('/')
      const kind = page.locator('input[name="pets.0.kind"]')
      await expect(kind).toHaveValue('cat')
      await page.getByRole('button', { name: 'Remove Pets item 1' }).click()
      await expect(kind).toHaveValue('dog')

      await kind.fill('bird')
      const note = page.locator('input[name="pets.0.note"]')
      await expect(note).toBeVisible()
      await expect(note).toHaveValue('')
    })

    for (const [which, item, left] of [
      ['first', 1, 'cat'],
      ['last', 2, 'bird'],
    ] as const) {
      test(`starts blank a row added once the ${which} is removed`, async ({
        page,
      }) => {
        const pets = petsOf([
          { kind: 'bird', note: 'Sings' },
          { kind: 'cat', note: 'Sleeps' },
        ])
        await inject(page, JSON.stringify(pets))
        await page.goto('/')
        const kinds = page.locator('input[name$=".kind"]')
        await expect(kinds).toHaveCount(2)
        await page
          .getByRole('button', { name: `Remove Pets item ${item}` })
          .click()
        await expect(kinds).toHaveCount(1)
        await expect(kinds).toHaveValue(left)

        await page.getByRole('button', { name: 'Add item' }).click()
        await expect(kinds).toHaveCount(2)
        await page.locator('input[name="pets.1.note"]').fill('Mine')
        await expect(kinds.nth(0)).toHaveValue(left)
        await expect(kinds.nth(1)).toHaveValue('')
      })
    }
  }
)
