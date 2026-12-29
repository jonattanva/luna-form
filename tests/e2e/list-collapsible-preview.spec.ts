import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

type Host = Window & {
  __lunaEcho?: () => number
  __lunaWrite?: (values: Record<string, unknown>) => void
}

// The host writing values of its own, by code: an undo, a record swapped.
async function write(page: Page, values: Record<string, unknown>) {
  await page.evaluate(
    (written) => (window as Host).__lunaWrite?.(written),
    values
  )
}

const HEADER_FIXTURE = `{
  "sections": [
    {
      "fields": [
        {
          "label": "Multi List",
          "name": "multi",
          "type": "list",
          "advanced": {
            "preview": { "label": "key", "tags": ["value"] }
          },
          "fields": [
            { "name": "key", "label": "Key", "type": "input/text" },
            { "name": "value", "label": "Value", "type": "input/text" }
          ]
        },
        {
          "label": "Single List",
          "name": "single",
          "type": "list",
          "advanced": {
            "collapsed": true,
            "preview": { "label": "item" }
          },
          "fields": [
            { "name": "item", "label": "Item", "type": "input/text" }
          ]
        }
      ]
    }
  ],
  "value": {
    "multi": [{ "key": "K1", "value": "V1" }],
    "single": [{ "item": "S1" }]
  }
}`

test.describe('List Collapsible - Preview', { tag: ['@e2e'] }, () => {
  test.beforeEach(async ({ page }) => {
    await inject(page, HEADER_FIXTURE)
    await page.goto('')
  })

  test('single-field collapsed: preview reflects initial value on first render', async ({
    page,
  }) => {
    // Inputs in a collapsed item live inside <Activity mode="hidden">; their
    // effects don't run yet, so the preview must fall back to the initial
    // value tree resolved by the parent FieldList.
    await expect(page.locator('input[name="single.0.item"]')).toBeHidden()
    await expect(page.locator('button').filter({ hasText: 'S1' })).toBeVisible()
  })

  test('multi-field tags preview shows label and tags correctly', async ({
    page,
  }) => {
    // Collapse the multi item so the preview renders inline in the header
    await page
      .getByRole('button', { name: 'Collapse K1 (Multi List 1)' })
      .click()

    const card = page.locator('[data-slot="list-item-card"]')
    await expect(card.getByText('K1')).toBeVisible()
    await expect(card.getByText('V1')).toBeVisible()
  })

  test('preview reflects edits made after expanding the item', async ({
    page,
  }) => {
    await page
      .getByRole('button', { name: 'Expand S1 (Single List 1)' })
      .click()

    await page.locator('input[name="single.0.item"]').fill('Edited')

    await page
      .getByRole('button', { name: 'Collapse Edited (Single List 1)' })
      .click()
    await expect(page.getByText('Edited')).toBeVisible()
  })

  test('single-field: label is visible while collapsed and after expanding', async ({
    page,
  }) => {
    // Initially collapsed
    await expect(page.locator('input[name="single.0.item"]')).toBeHidden()
    await expect(page.locator('button').filter({ hasText: 'S1' })).toBeVisible()

    // Expand and the header label remains
    await page
      .getByRole('button', { name: 'Expand S1 (Single List 1)' })
      .click()
    await expect(page.locator('input[name="single.0.item"]')).toBeVisible()
    await expect(page.locator('button').filter({ hasText: 'S1' })).toBeVisible()
  })
})

// A row holds a date as `yyyy-MM-dd`; its preview shows the day the way the
// field does, in the label and in the tags alike.
test.describe('List Collapsible - Date preview', { tag: ['@e2e'] }, () => {
  test('a date in the preview is shown in its field format', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "sections": [{
          "fields": [{
            "label": "Stays",
            "name": "stays",
            "type": "list",
            "advanced": {
              "collapsed": true,
              "preview": { "label": "check_in", "tags": ["check_out"] }
            },
            "fields": [
              {
                "name": "check_in",
                "label": "Check-in",
                "type": "input/date",
                "advanced": { "format": "dd/MM/yyyy" }
              },
              { "name": "check_out", "label": "Check-out", "type": "input/date" }
            ]
          }]
        }],
        "value": { "stays": [{ "check_in": "2026-10-05", "check_out": "2026-10-09" }] }
      }`
    )
    await page.goto('')

    const card = page.locator('[data-slot="list-item-card"]')
    await expect(card.getByText('05/10/2026')).toBeVisible()
    await expect(card.getByText('October 9, 2026')).toBeVisible()
  })
})

test.describe('List Collapsible - Controlled host', { tag: ['@e2e'] }, () => {
  test('on a controlled host, a nested row previews what is typed in it alone', async ({
    page,
  }) => {
    // The host hands its value back on every keystroke, and a row no longer
    // renders for it: the row typed in follows through its own subscriptions,
    // and the rows beside it keep showing what they hold.
    await inject(
      page,
      `{
        "sections": [{
          "fields": [{
            "name": "section",
            "label": "Section",
            "type": "list",
            "fields": [
              { "name": "title", "label": "Title", "type": "input/text" },
              {
                "name": "field",
                "label": "Question",
                "type": "list",
                "advanced": {
                  "collapsed": true,
                  "preview": { "label": "label", "tags": ["name"], "badge": "type" }
                },
                "fields": [
                  { "name": "label", "label": "Label", "type": "input/text" },
                  { "name": "name", "label": "Name", "type": "input/text" },
                  { "name": "type", "label": "Type", "type": "input/text" }
                ]
              }
            ]
          }]
        }],
        "value": {
          "section": [{
            "title": "S",
            "field": [
              { "label": "First", "name": "first", "type": "text" },
              { "label": "Second", "name": "second", "type": "email" }
            ]
          }]
        }
      }`
    )
    await page.goto('/reactive')

    const rows = page.locator(
      '[data-slot="list-item-card"] [data-slot="list-item-card"]'
    )
    await expect(rows).toHaveCount(2)

    await rows.nth(0).locator('button[aria-expanded="false"]').click()
    await page.locator('input[name="section.0.field.0.label"]').fill('Renamed')
    await page.locator('input[name="section.0.field.0.name"]').fill('renamed')
    await page.locator('input[name="section.0.field.0.type"]').fill('number')

    // The label follows while the row is open, the tags and the badge once it
    // is collapsed again.
    await expect(
      rows.nth(0).getByText('Renamed', { exact: true })
    ).toBeVisible()
    await rows.nth(0).locator('button[aria-expanded="true"]').click()
    await expect(
      rows.nth(0).getByText('renamed', { exact: true })
    ).toBeVisible()
    await expect(rows.nth(0).getByText('number', { exact: true })).toBeVisible()

    await expect(rows.nth(1).getByText('Second', { exact: true })).toBeVisible()
    await expect(rows.nth(1).getByText('second', { exact: true })).toBeVisible()
    await expect(rows.nth(1).getByText('email', { exact: true })).toBeVisible()

    // A row added after the host has handed its value back starts empty and
    // previews what is typed into it.
    await page.getByRole('button', { name: 'Add item' }).first().click()
    await expect(rows).toHaveCount(3)
    await rows.nth(2).locator('button[aria-expanded="false"]').click()
    await page.locator('input[name="section.0.field.2.label"]').fill('Third')
    await rows.nth(2).locator('button[aria-expanded="true"]').click()
    await expect(rows.nth(2).getByText('Third', { exact: true })).toBeVisible()

    // Removing the first row leaves the others previewing their own values.
    await page
      .getByRole('button', {
        name: 'Remove Renamed (Question item 1)',
      })
      .click()
    await expect(rows).toHaveCount(2)
    await expect(rows.nth(0).getByText('Second', { exact: true })).toBeVisible()
    await expect(rows.nth(0).getByText('email', { exact: true })).toBeVisible()
    await expect(rows.nth(1).getByText('Third', { exact: true })).toBeVisible()
  })
})

// A header shows what the form holds. The value a row opened with is what it
// holds at first and no more than that: a field can lose it since.
test.describe('List Collapsible - Header of a row', { tag: ['@e2e'] }, () => {
  const text = (name: string, rest: object = {}) => ({
    label: name,
    name,
    type: 'input/text',
    ...rest,
  })

  const pets = (advanced: object, value: object[], host?: object) =>
    JSON.stringify({
      ...(host ? { host } : {}),
      sections: [
        {
          fields: [
            {
              label: 'Pets',
              name: 'pets',
              type: 'list',
              advanced,
              fields: [
                text('kind', {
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
                }),
                text('note'),
              ],
            },
          ],
        },
      ],
      value: { pets: value },
    })

  const cards = (page: Page) => page.locator('[data-slot="list-item-card"]')

  test('drops what a rule took out of the row', async ({ page }) => {
    await inject(
      page,
      pets({ preview: { label: 'kind', tags: ['note'] } }, [
        { kind: 'cat', note: 'Sleeps' },
      ])
    )
    await page.goto('/')
    await page.locator('input[name="pets.0.kind"]').fill('dog')
    await expect(page.locator('input[name="pets.0.note"]')).toHaveCount(0)

    await page.getByRole('button', { name: 'Collapse dog (Pets 1)' }).click()
    await expect(
      page.getByRole('button', { name: 'Expand dog (Pets 1)' })
    ).toBeVisible()
    await expect(cards(page).getByText('Sleeps')).toHaveCount(0)
  })

  // Out of the form and out of the host: what the row opened with is no more.
  test('shows nothing of a field that comes back blank', async ({ page }) => {
    await inject(
      page,
      pets(
        { preview: { label: 'kind', tags: ['note'] } },
        [{ kind: 'cat', note: 'Sleeps' }],
        { nested: true }
      )
    )
    await page.goto('/reactive')
    const kind = page.locator('input[name="pets.0.kind"]')
    const note = page.locator('input[name="pets.0.note"]')
    await expect(note).toHaveValue('Sleeps')
    await kind.fill('dog')
    await expect(note).toHaveCount(0)
    await kind.fill('cat')
    await expect(note).toHaveValue('')
    await page.getByRole('button', { name: 'Collapse cat (Pets 1)' }).click()
    await expect(
      page.getByRole('button', { name: 'Expand cat (Pets 1)' })
    ).toBeVisible()
    await expect(cards(page).getByText('Sleeps')).toHaveCount(0)

    // Every row is reported with the one added, and this one holds no note.
    await page.getByRole('button', { name: 'Add item' }).click()
    await expect(page.locator('input[name="pets.1.kind"]')).toBeVisible()
    await expect(cards(page).getByText('Sleeps')).toHaveCount(0)
  })

  // The host is not told of it, and goes on holding what the form let go. Put
  // away and shown again, the list has nothing new to take from there.
  test('leaves out what a rule hides as the form opens', async ({ page }) => {
    const { sections, value } = JSON.parse(
      pets(
        {
          collapsed: true,
          keepValue: true,
          preview: { label: 'kind', tags: ['note'] },
        },
        [
          { kind: 'dog', note: 'Sleeps' },
          { kind: 'cat', note: 'Eats' },
        ]
      )
    )
    const change = [
      { action: 'state', target: 'pets', state: { hidden: true }, when: 'off' },
    ]
    sections[0].fields.push(text('mode', { event: { change } }))
    await inject(page, JSON.stringify({ sections, value }))
    await page.goto('/reactive')
    await expect(cards(page).getByText('Eats')).toBeVisible()
    await expect(cards(page).getByText('Sleeps')).toHaveCount(0)

    const mode = page.locator('input[name="mode"]')
    await mode.fill('off')
    await expect(cards(page).first()).toBeHidden()
    await mode.fill('on')

    await expect(cards(page).getByText('Eats')).toBeVisible()
    await expect(cards(page).getByText('Sleeps')).toHaveCount(0)
  })

  test('drops what the host took away', async ({ page }) => {
    await inject(
      page,
      pets(
        { collapsed: true, preview: { label: 'kind', tags: ['note'] } },
        [{ kind: 'cat', note: 'Sleeps' }],
        { declared: true, nested: true }
      )
    )
    await page.goto('/reactive')
    await expect(cards(page).getByText('Sleeps')).toBeVisible()

    // Open, the field follows the host; closed again, so does the header.
    await page.getByRole('button', { name: 'Expand cat (Pets 1)' }).click()
    await expect(page.locator('input[name="pets.0.note"]')).toHaveValue(
      'Sleeps'
    )
    await write(page, { pets: [{ kind: 'cat' }] })
    await expect(page.locator('input[name="pets.0.note"]')).toHaveValue('')
    await page.getByRole('button', { name: 'Collapse cat (Pets 1)' }).click()
    await expect(
      page.getByRole('button', { name: 'Expand cat (Pets 1)' })
    ).toBeVisible()
    await expect(cards(page).getByText('Sleeps')).toHaveCount(0)
  })

  // A list opens with as many rows as it takes, and the ones left out are not
  // waiting for a row to show them.
  test('shows nothing of a row the list had no room for', async ({ page }) => {
    await inject(
      page,
      pets(
        {
          collapsed: true,
          length: { max: 2 },
          preview: { label: 'kind', tags: ['code'] },
        },
        [
          { code: 'C1', kind: 'cat' },
          { code: 'C2', kind: 'fish' },
          { code: 'C3', kind: 'bird' },
        ]
      )
    )
    await page.goto('/')
    await expect(cards(page).getByText('C2')).toBeVisible()

    await page
      .getByRole('button', { name: 'Remove fish (Pets item 2)' })
      .click()
    await expect(cards(page)).toHaveCount(1)
    await page.getByRole('button', { name: /^Add item/ }).click()

    await expect(cards(page)).toHaveCount(2)
    await expect(
      cards(page).nth(1).getByText('Pets 2', { exact: true })
    ).toBeVisible()
    await expect(cards(page).getByText(/^C/)).toHaveText(['C1'])
  })

  // A blank counts as none, whether the host left it out, handed it empty or a
  // person has just added the row.
  test('counts a blank as none in a row handed and in one added', async ({
    page,
  }) => {
    const preview = {
      badge: {
        label: 'Few',
        when: { field: 'note', operator: 'lt', value: 5 },
      },
      label: 'kind',
    }
    await inject(
      page,
      pets({ collapsed: true, preview }, [
        { kind: 'cat', note: '7' },
        { kind: 'fish', note: '' },
        { kind: 'bird' },
      ])
    )
    await page.goto('/')
    await page.getByRole('button', { name: 'Add item' }).click()

    await expect(cards(page)).toHaveCount(4)
    await expect(cards(page).filter({ hasText: 'Few' })).toHaveCount(3)
    await expect(cards(page).nth(0)).not.toContainText('Few')
  })

  // A row can carry what no field of the list holds, such as the title of the
  // section its questions are in. It is the host's to change.
  const survey = (titles: string[], host: object = {}) =>
    JSON.stringify({
      host: { nested: true, ...host },
      sections: [
        {
          fields: [
            {
              label: 'Section',
              name: 'section',
              type: 'list',
              advanced: { action: 'Add section' },
              fields: [
                text('note'),
                {
                  label: 'Question',
                  name: 'field',
                  type: 'list',
                  advanced: {
                    collapsed: true,
                    length: { min: 0 },
                    preview: {
                      label: 'label',
                      tags: ['code', { field: 'title', scope: 'parent' }],
                    },
                  },
                  fields: [text('label'), text('hint')],
                },
              ],
            },
          ],
        },
      ],
      value: { section: titles.map(titled) },
    })

  const titled = (title: string) => ({
    field: [{ code: 'C1', label: 'Name' }],
    title,
  })

  const tags = (page: Page) => page.getByLabel('Preview')

  // The rows a list reports hold their fields alone, so a host that stores
  // those has the title no more: the header goes on showing the one it had.
  test('follows what the host keeps in a row beside its fields', async ({
    page,
  }) => {
    await inject(page, survey(['About you']))
    await page.goto('/reactive')
    await expect(tags(page)).toHaveText('C1·About you')

    await write(page, { section: [titled('Your request')] })
    await expect(tags(page)).toHaveText('C1·Your request')

    await page.getByRole('button', { name: 'Add section' }).click()
    await expect(page.locator('input[name="section.1.note"]')).toBeVisible()
    await expect(tags(page)).toHaveText('C1·About you')
  })

  test('follows it in a row that moved up', async ({ page }) => {
    await inject(page, survey(['About you', 'Your request']))
    await page.goto('/reactive')
    await expect(tags(page)).toHaveText(['C1·About you', 'C1·Your request'])

    await page.getByRole('button', { name: 'Remove Section item 1' }).click()
    await expect(tags(page)).toHaveText(['C1·Your request'])

    await write(page, { section: [titled('Anything else')] })
    await expect(tags(page)).toHaveText(['C1·Anything else'])
  })

  // The rows are the ones the host was told, and it says more of them: its
  // answer counts for that.
  test('shows what the host puts in a row as it answers that it was added', async ({
    page,
  }) => {
    await inject(page, survey(['About you'], { holdEcho: true }))
    await page.goto('/reactive')
    await expect(tags(page)).toHaveText('C1·About you')
    await page.getByRole('button', { name: 'Add section' }).click()
    await expect(page.locator('input[name="section.1.note"]')).toBeVisible()

    await write(page, { section: ['You', 'Your request'].map(titled) })

    await expect(tags(page)).toHaveText(['C1·You', 'C1·Your request'])
  })

  // Until it answers, the host has the row that is gone where the next one is.
  test('shows nothing of a row that is gone while the host is yet to answer', async ({
    page,
  }) => {
    const titles = ['About you', 'Your request']
    await inject(page, survey(titles, { holdEcho: true }))
    await page.goto('/reactive')
    await expect(tags(page)).toHaveText(['C1·About you', 'C1·Your request'])
    await page.getByRole('button', { name: 'Remove Section item 1' }).click()

    let isBehind = true
    while (isBehind) {
      await expect(tags(page)).toHaveText(['C1·Your request'])
      isBehind = await page.evaluate(
        () => ((window as Host).__lunaEcho?.() ?? 0) > 0
      )
    }

    await write(page, { section: [titled('Anything else')] })
    await expect(tags(page)).toHaveText(['C1·Anything else'])
  })
})
