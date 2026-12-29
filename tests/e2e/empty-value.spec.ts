import {
  expect,
  test,
  type ConsoleMessage,
  type Locator,
  type Page,
} from '@playwright/test'
import { inject } from './support/inject'

// A form can be filled from the outside. Whether it can be EMPTIED from the
// outside is what this settles, and the two answers are deliberately different:
// a value that names a field and holds nothing in it empties it, a value that
// never mentions the field leaves it alone.
//
// The difference matters to any host that owns the object it passes and can put
// it back the way it was — an undo, a record swapped underneath the form, a
// discard. Reverting does not empty a key, it removes it, so without the first
// rule the input would go on showing text that no longer exists anywhere else;
// and without the second, a host passing a partial object would watch fields it
// never mentioned clear themselves.
//
// Driven from /reactive, which holds the values a host would hold and offers a
// Reset that puts them back to what the form declared.

/** Builds a form of one text field, around whatever the host starts holding. */
function formWith(value: string, extra = ''): string {
  return `{
    "value": ${value},
    "sections": [
      {
        "fields": [
          {
            "advanced": {
              "data": {
                "testid": "name"
              }
            },
            "label": "Name",
            "name": "name",
            "type": "input/text"${extra}
          }
        ]
      }
    ]
  }`
}

test.describe('Emptying a field from the value prop', { tag: ['@e2e'] }, () => {
  test('should empty a field the value names and holds nothing in', async ({
    page,
  }) => {
    await inject(page, formWith(`{ "name": "" }`))
    await page.goto('/reactive')

    const name = page.getByTestId('name')
    await name.fill('John Doe')
    await expect(name).toHaveValue('John Doe')

    await page.getByRole('button', { name: 'Reset values' }).click()

    await expect(name).toHaveValue('')
  })

  // The page of a form nobody has sent yet may hold nothing of it, and still
  // have a button of its own to clear it.
  test('should empty a field once the value names it with nothing in it', async ({
    page,
  }) => {
    const form = JSON.parse(formWith(`{}`))
    await inject(page, JSON.stringify({ ...form, host: { holdEcho: true } }))
    await page.goto('/reactive')

    const name = page.getByTestId('name')
    await name.fill('John Doe')
    await expect(name).toHaveValue('John Doe')

    await page.evaluate(() => {
      ;(window as Host).__lunaWrite?.({ name: undefined })
    })

    await expect(name).toHaveValue('')
  })

  test('should leave a field the value never mentions alone', async ({
    page,
  }) => {
    await inject(page, formWith(`{}`))
    await page.goto('/reactive')

    const name = page.getByTestId('name')
    await name.fill('John Doe')
    await expect(name).toHaveValue('John Doe')

    await page.getByRole('button', { name: 'Reset values' }).click()

    // Deliberate, and the reason `withDeclaredFields` exists: a host that
    // passes a partial object is saying nothing about this field, not saying it
    // is empty.
    await expect(name).toHaveValue('John Doe')
  })

  // A default is where a field nobody answered starts. An empty text was left
  // there by somebody, so the field opens the way they left it and goes back to
  // it; `null` and a key that is not there are no answer.
  for (const { opens, title, value } of [
    { opens: '', title: 'an empty text', value: `{ "name": "" }` },
    { opens: 'Anonymous', title: 'null', value: `{ "name": null }` },
    { opens: 'Anonymous', title: 'nothing', value: `{}` },
  ]) {
    test(`should open a field with a default as ${JSON.stringify(opens)} when the host holds ${title}`, async ({
      page,
    }) => {
      await inject(
        page,
        formWith(value, `,\n            "defaultValue": "Anonymous"`)
      )
      await page.goto('/reactive')

      const name = page.getByTestId('name')
      await expect(name).toHaveValue(opens)

      await name.fill('John Doe')
      await expect(name).toHaveValue('John Doe')

      await page.getByRole('button', { name: 'Reset values' }).click()

      await expect(name).toHaveValue(opens)
    })
  }

  // A checkbox and a Yes/No have only a yes and a no to show, and no way to be
  // left empty: handed an empty text, they start from their default.
  test('should leave a field of any type empty but one with only a yes and a no', async ({
    page,
  }) => {
    const source = [
      { label: 'One', value: 'one' },
      { label: 'Two', value: 'two' },
    ]
    const fields = [
      { defaultValue: 5, name: 'number', type: 'input/number' },
      { defaultValue: '2026-10-05', name: 'date', type: 'input/date' },
      { defaultValue: 'guest', name: 'area', type: 'textarea' },
      { defaultValue: 'one', name: 'radio', source, type: 'radio' },
      { defaultValue: 'one', name: 'select', source, type: 'select' },
      { defaultValue: ['one'], name: 'chips', source, type: 'chips' },
      { defaultValue: true, name: 'check', type: 'checkbox' },
      { defaultValue: 'true', name: 'active', type: 'select/active' },
    ].map((field) => ({ ...field, label: field.name }))
    const value = Object.fromEntries(fields.map(({ name }) => [name, '']))
    await inject(page, JSON.stringify({ sections: [{ fields }], value }))
    await page.goto('/')

    await expect(page.locator('input[name="number"]')).toHaveValue('')
    await expect(page.locator('input[name="date"]')).toHaveValue('')
    await expect(page.locator('textarea[name="area"]')).toHaveValue('')
    await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
    await expect(page.getByRole('combobox', { name: 'select' })).toHaveText('')
    await expect(page.getByRole('checkbox')).toBeChecked()
    await expect(page.getByRole('combobox', { name: 'active' })).toHaveText(
      'Yes'
    )

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.locator('pre code')).toContainText(
      JSON.stringify(
        { area: '', select: '', chips: [], check: true, active: true },
        null,
        2
      )
    )
  })
})

type ValueChange = { name: string; value: unknown }

type Host = Window & {
  __lunaWrite?: (values: Record<string, unknown>) => void
}

// The same two rules inside a list's rows, for a host that keeps the shape the
// form declares -- `field` an array of row objects -- and drops a key when the
// field under it is reported empty, which is what a store that only holds what
// was written does. Such a host passes its record through `withDeclaredFields`,
// and that has to reach every row, including a field a row takes from
// `definition` through a `$ref`. See `writeNested` in the /reactive page.
function rowsWith(value: string, blank = 'missing'): string {
  return `{
    "host": { "nested": true, "declared": true, "blank": "${blank}" },
    "value": ${value},
    "definition": {
      "key": { "label": "Key", "name": "key", "type": "input/text" }
    },
    "sections": [
      {
        "fields": [
          {
            "label": "Field",
            "name": "field",
            "type": "list",
            "advanced": { "action": "Add field" },
            "fields": [
              { "label": "Label", "name": "label", "type": "input/text" },
              { "$ref": "#/definition/key" },
              { "label": "Note", "name": "note", "type": "input/text" }
            ]
          }
        ]
      }
    ]
  }`
}

/** Every `field` row array the form reports to the host, in order. */
function captureRows(page: Page): unknown[][] {
  const reports: unknown[][] = []
  page.on('console', (message: ConsoleMessage) => {
    if (!message.text().startsWith('Form values changed:')) {
      return
    }
    message
      .args()[1]
      ?.jsonValue()
      .then((change: ValueChange) => {
        if (change.name === 'field' && Array.isArray(change.value)) {
          reports.push(change.value)
        }
      })
      .catch(() => {})
  })
  return reports
}

/** The non-empty `key` of each reported row. */
function keysOf(rows: unknown[] | undefined): string[] {
  return (rows ?? []).flatMap((row) => {
    const key =
      typeof row === 'object' && row !== null ? Reflect.get(row, 'key') : null
    return typeof key === 'string' && key !== '' ? [key] : []
  })
}

test.describe(
  'Emptying a list row from the value prop',
  { tag: ['@e2e'] },
  () => {
    // Removing a row that is not the last moves every row below it up, and the
    // record the host still holds from before the removal has the row it
    // replaced at its new position. A field the moved row left blank takes
    // nothing from it.
    test('should keep a row empty when a row above it is removed', async ({
      page,
    }) => {
      const reports = captureRows(page)
      await inject(
        page,
        rowsWith(`{
        "field": [
          { "label": "First", "key": "first" },
          { "label": "Second", "key": "second" }
        ]
      }`)
      )
      await page.goto('/reactive')

      const labels = page.locator('input[name^="field."][name$=".label"]')
      const keys = page.locator('input[name^="field."][name$=".key"]')
      await expect(labels).toHaveCount(2)

      await page.getByRole('button', { name: 'Add field' }).click()
      await expect(labels).toHaveCount(3)

      await page.getByRole('button', { name: 'Remove Field item 1' }).click()
      await expect(labels).toHaveCount(2)
      await expect(labels.nth(0)).toHaveValue('Second')
      await expect(keys.nth(0)).toHaveValue('second')
      await expect(labels.nth(1)).toHaveValue('')
      await expect(keys.nth(1)).toHaveValue('')

      // Read again after the next add, which reports the rows with what the
      // moved row holds: a value it took from the row it replaced shows up by
      // then, and would be stored twice.
      await page.getByRole('button', { name: 'Add field' }).click()
      await expect(labels).toHaveCount(3)
      await expect(labels.nth(1)).toHaveValue('')
      await expect(keys.nth(1)).toHaveValue('')
      await expect.poll(() => keysOf(reports.at(-1))).toEqual(['second'])
    })

    // An undo, the same way: the host puts back a row that never had the fields
    // typed into it since, and they are gone from it rather than empty.
    test('should empty the fields of a row the host reverts', async ({
      page,
    }) => {
      await inject(page, rowsWith(`{ "field": [{ "label": "First" }] }`))
      await page.goto('/reactive')

      const key = page.locator('input[name^="field."][name$=".key"]').first()
      const note = page.locator('input[name^="field."][name$=".note"]').first()
      await key.fill('first')
      await note.fill('Typed after')
      await expect(key).toHaveValue('first')
      await expect(note).toHaveValue('Typed after')

      await page.getByRole('button', { name: 'Reset values' }).click()

      await expect(key).toHaveValue('')
      await expect(note).toHaveValue('')
    })

    // A field nobody touched goes back as the host stored it: a blank it holds
    // is not the same as one it never had, for a rule that fills in what is
    // missing.
    test('should report a blank the way the host holds it when a row is added', async ({
      page,
    }) => {
      const reports = captureRows(page)
      const row = { key: '', label: 'First', note: null }
      await inject(page, rowsWith(JSON.stringify({ field: [row] })))
      await page.goto('/reactive')
      await expect(page.locator('input[name="field.0.label"]')).toHaveValue(
        'First'
      )

      await page.getByRole('button', { name: 'Add field' }).click()
      await expect.poll(() => reports.at(-1)?.[0]).toEqual(row)
    })

    // The host answers the removal with its rows one place up, and the row that
    // moved is still the one whose blanks it wrote that way.
    test('should report a blank the way the host holds it in a row that moved up', async ({
      page,
    }) => {
      const reports = captureRows(page)
      const row = { key: '', label: 'Second', note: null }
      const field = [{ key: 'first', label: 'First' }, row, { label: 'Third' }]
      await inject(page, rowsWith(JSON.stringify({ field })))
      await page.goto('/reactive')
      const labels = page.locator('input[name^="field."][name$=".label"]')
      await expect(labels.nth(2)).toHaveValue('Third')

      await page.getByRole('button', { name: 'Remove Field item 1' }).click()
      await expect(labels).toHaveCount(2)
      await page.getByRole('button', { name: 'Add field' }).click()
      await expect
        .poll(() => reports.at(-1))
        .toEqual([row, { label: 'Third' }, {}])
    })

    // A row added reports every row of the list, and what a row opened with is
    // no part of that once it is gone from it: the person emptied the field, and
    // the host stores the blank as `null`, or the host took the value back.
    for (const [how, take] of [
      ['emptied', (key: Locator) => key.fill('')],
      [
        'taken back',
        (key: Locator) =>
          key.evaluate(() => {
            ;(window as Host).__lunaWrite?.({ field: [{ label: 'First' }] })
          }),
      ],
    ] as const) {
      test(`should not bring back what was ${how} in a row when another is added`, async ({
        page,
      }) => {
        const reports = captureRows(page)
        await inject(
          page,
          rowsWith(
            `{ "field": [{ "label": "First", "key": "first" }] }`,
            'null'
          )
        )
        await page.goto('/reactive')
        const key = page.locator('input[name="field.0.key"]')
        await expect(key).toHaveValue('first')
        await take(key)
        await expect(key).toHaveValue('')

        await page.getByRole('button', { name: 'Add field' }).click()
        await page.locator('input[name="field.1.key"]').fill('second')
        await page.getByRole('button', { name: 'Add field' }).click()

        await expect.poll(() => keysOf(reports.at(-1))).toEqual(['second'])
        await expect(key).toHaveValue('')
      })
    }
  }
)
