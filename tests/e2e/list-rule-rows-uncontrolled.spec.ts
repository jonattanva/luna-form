import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

// A `value` rule hands a list its rows, and the form keeps each value those
// rows carry, whether the host feeds the value back or leaves the form to hold
// it. `kind` has a default, so a row that lost what it was given would show it.
const KIND = {
  label: 'Kind',
  name: 'kind',
  type: 'input/text',
  defaultValue: 'auto',
}
const DETAIL = { label: 'Detail', name: 'detail', type: 'input/text' }
const NOTE = {
  advanced: { keepValue: true },
  label: 'Note',
  name: 'note',
  type: 'input/text',
}
const ROWS = [
  { kind: 'first', detail: 'One' },
  { kind: 'second', detail: 'Two' },
]

type Preset = {
  fields?: object[]
  host?: object
  rows?: object[]
  value?: object
}

// Shows `target`, a hidden field of the row, while the field holds `when`.
function reveal(target: string, when: string) {
  return {
    action: 'state',
    state: { hidden: false },
    target: `items/${target}`,
    when,
  }
}

async function pick(page: Page, name: string) {
  const preset = page.getByRole('combobox').first()
  await preset.click()
  await page.getByRole('option', { name, exact: true }).click()
  // The options hand the focus back as they close, and a key pressed before
  // that lands on the button.
  await expect(preset).toBeFocused()
}

async function pickPreset(
  page: Page,
  route: string,
  { fields = [KIND, DETAIL], host, rows = ROWS, value }: Preset = {}
) {
  const preset = {
    label: 'Preset',
    name: 'preset',
    type: 'select',
    advanced: { transient: true },
    source: [
      { label: 'One row', value: 'one', rows: [{ detail: 'Alone' }] },
      { label: 'Two rows', value: 'two', rows },
    ],
    event: { change: [{ action: 'value', value: { items: '{rows}' } }] },
  }
  const items = { label: 'Items', name: 'items', type: 'list', fields }
  await inject(
    page,
    JSON.stringify({ host, sections: [{ fields: [preset, items] }], value })
  )
  await page.goto(route)
  await pick(page, 'Two rows')
  await expect(page.locator('input[name="items.1.detail"]')).toHaveValue('Two')
}

async function writeHost(page: Page, values: Record<string, unknown>) {
  await page.evaluate((values) => {
    const write = (
      window as Window & {
        __lunaWrite?: (values: Record<string, unknown>) => void
      }
    ).__lunaWrite
    if (!write) {
      throw new Error('The page has no host to write with')
    }
    write(values)
  }, values)
}

test.describe('Rows a value rule assigns', { tag: ['@e2e'] }, () => {
  test('keep their values when the host feeds them back', async ({ page }) => {
    await pickPreset(page, '/reactive')

    await expect(page.locator('input[name="items.0.kind"]')).toHaveValue(
      'first'
    )
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue(
      'second'
    )
  })

  test('keep their values when the form holds them itself', async ({
    page,
  }) => {
    await pickPreset(page, '/')

    await expect(page.locator('input[name="items.0.kind"]')).toHaveValue(
      'first'
    )
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue(
      'second'
    )
  })

  // Its rows have no header to fold under, so nothing keeps what is in them as
  // React takes their fields off and on again, which it does in development.
  test('keep their values in a list of a single field', async ({ page }) => {
    await pickPreset(page, '/', { fields: [DETAIL] })

    await expect(page.locator('input[name="items.0.detail"]')).toHaveValue(
      'One'
    )
  })

  test('stay empty where the host empties one', async ({ page }) => {
    await pickPreset(page, '/reactive', { host: { nested: true } })
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue(
      'second'
    )

    await writeHost(page, {
      items: [
        { kind: 'first', detail: 'One' },
        { kind: '', detail: 'Changed' },
      ],
    })

    await expect(page.locator('input[name="items.1.detail"]')).toHaveValue(
      'Changed'
    )
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue('')
  })

  // Nobody told it of the rows the rule gave, so the ones it hands are its own
  // word and not a late answer: they come in whole, and so does having none.
  for (const { handed, shown, title } of [
    {
      handed: [{ kind: 'own', detail: 'Own' }],
      shown: ['Own'],
      title: 'the one',
    },
    { handed: [], shown: [''], title: 'none' },
  ]) {
    test(`give way to ${title} a host that hears of no change hands`, async ({
      page,
    }) => {
      await pickPreset(page, '/reactive', { host: { listens: false } })

      await writeHost(page, { items: handed })

      const details = page.locator('input[name$=".detail"]')
      await expect(details).toHaveCount(shown.length)
      for (const [at, detail] of shown.entries()) {
        await expect(details.nth(at)).toHaveValue(detail)
      }
    })
  }

  test('take their default when the host leaves one out', async ({ page }) => {
    await pickPreset(page, '/reactive', { host: { nested: true } })
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue(
      'second'
    )

    await writeHost(page, {
      items: [{ kind: 'first', detail: 'One' }, { detail: 'Changed' }],
    })

    await expect(page.locator('input[name="items.1.detail"]')).toHaveValue(
      'Changed'
    )
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue('auto')
  })

  // A key the rule leaves out, or gives no value for, is one the row does not
  // have, and its field starts from its default: in the row that was there
  // before the rule as in a new one. An empty text is a value it gives. A field
  // that holds nothing shows its default as well, so what tells is what its
  // rules reveal.
  for (const { holds, kind, what } of [
    { holds: 'auto', kind: {}, what: 'leaves out' },
    { holds: 'auto', kind: { kind: null }, what: 'gives as null' },
    { holds: '', kind: { kind: '' }, what: 'gives empty' },
  ]) {
    test(`hold ${JSON.stringify(holds)} for a key the rule ${what}`, async ({
      page,
    }) => {
      await pickPreset(page, '/', {
        fields: [
          { ...KIND, event: { change: [reveal('own', 'auto')] } },
          DETAIL,
          { hidden: true, label: 'Own', name: 'own', type: 'input/text' },
        ],
        rows: [
          { ...kind, detail: 'One' },
          { ...kind, detail: 'Two' },
        ],
        value: { items: [{ kind: 'old', detail: 'Old' }] },
      })

      for (const row of [0, 1]) {
        await expect(
          page.locator(`input[name="items.${row}.kind"]`)
        ).toHaveValue(holds)
        await expect(
          page.locator(`input[name="items.${row}.own"]`)
        ).toBeVisible({ visible: holds === 'auto' })
      }
    })
  }

  // What the row that was there held goes with it, whatever the host was told of
  // it by then and whether or not it has answered.
  for (const [where, route, host] of [
    ['the form holds them itself', '/', undefined],
    ['the host feeds them back', '/reactive', { nested: true }],
    [
      'the host is yet to answer',
      '/reactive',
      { holdEcho: true, nested: true },
    ],
  ] as const) {
    test(`leave blank a key they do not carry, when ${where}`, async ({
      page,
    }) => {
      await pickPreset(page, route, {
        fields: [{ ...KIND, defaultValue: undefined }, DETAIL],
        host,
      })
      const kind = page.locator('input[name="items.0.kind"]')
      await kind.fill('typed')

      await pick(page, 'One row')
      await expect(page.locator('input[name="items.0.detail"]')).toHaveValue(
        'Alone'
      )
      await expect(kind).toHaveValue('')
    })
  }

  // Keeping a value through a hide is for the row it belongs to: the one a rule
  // puts in its place starts from what the rule gives it.
  test('leave blank a field put away in the row that was there', async ({
    page,
  }) => {
    const hide = { ...reveal('note', 'none'), state: { hidden: true } }
    await pickPreset(page, '/', {
      fields: [{ ...KIND, event: { change: [hide] } }, DETAIL, NOTE],
      rows: ROWS.map((row) => ({ ...row, note: 'Old' })),
    })
    const note = page.locator('input[name="items.0.note"]')
    await expect(note).toHaveValue('Old')
    await page.locator('input[name="items.0.kind"]').fill('none')
    await expect(note).toBeHidden()

    await pick(page, 'One row')
    await expect(note).toBeVisible()
    await expect(note).toHaveValue('')
  })

  // The same for a row of the host's, which goes on holding it: handed its
  // `value` once, it never learns of the ones that took its place.
  test('leave blank a field put away in a row the host still has', async ({
    page,
  }) => {
    const hide = { ...reveal('note', 'none'), state: { hidden: true } }
    await pickPreset(page, '/', {
      fields: [{ ...KIND, event: { change: [hide] } }, DETAIL, NOTE],
      value: { items: [{ kind: 'none', note: 'Old' }] },
    })
    const note = page.locator('input[name="items.0.note"]')
    await expect(note).toBeVisible()
    await expect(note).toHaveValue('')
  })

  test('take their default again where a person had emptied it', async ({
    page,
  }) => {
    await pickPreset(page, '/')
    const kind = page.locator('input[name="items.0.kind"]')
    await kind.fill('')
    await expect(kind).toHaveValue('')

    await pick(page, 'One row')
    await expect(page.locator('input[name="items.0.detail"]')).toHaveValue(
      'Alone'
    )
    await expect(kind).toHaveValue('auto')
  })

  // The host handed the form more rows than the rule left, and still holds
  // them where the rule adds the next ones.
  test('keep their values over the rows the form opened with', async ({
    page,
  }) => {
    await pickPreset(page, '/', {
      value: {
        items: [
          { kind: 'old', detail: 'Old' },
          { kind: 'older', detail: 'Older' },
        ],
      },
    })
    await pick(page, 'One row')
    await expect(page.locator('input[name="items.1.detail"]')).toHaveCount(0)

    await pick(page, 'Two rows')
    await expect(page.locator('input[name="items.1.detail"]')).toBeVisible()
    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.locator('pre code')).toContainText('"kind": "second"')
    await expect(page.locator('pre code')).not.toContainText('"older"')
  })

  // The rules of a new row's field run on what the row was given, which is what
  // it shows: not on the default it would have had without it, and in a form
  // that holds the rows itself too.
  for (const [what, kind] of [
    ['with a default', KIND],
    ['without one', { ...KIND, defaultValue: undefined }],
  ] as const) {
    test(`run the rules of a field ${what} on the value they were given`, async ({
      page,
    }) => {
      await pickPreset(page, '/', {
        fields: [
          {
            ...kind,
            event: {
              change: [reveal('given', 'second'), reveal('own', 'auto')],
            },
          },
          DETAIL,
          { hidden: true, label: 'Given', name: 'given', type: 'input/text' },
          { hidden: true, label: 'Own', name: 'own', type: 'input/text' },
        ],
      })

      await expect(page.locator('input[name="items.1.given"]')).toBeVisible()
      await expect(page.locator('input[name="items.1.own"]')).toHaveCount(0)
    })
  }

  // And a field stays empty once a person empties it, in a row as anywhere
  // else.
  for (const [where, route, host] of [
    ['the form holds them itself', '/', undefined],
    ['the host feeds them back', '/reactive', { nested: true, declared: true }],
  ] as const) {
    test(`stay empty where a person empties them, when ${where}`, async ({
      page,
    }) => {
      await pickPreset(page, route, { host })
      const kind = page.locator('input[name="items.1.kind"]')
      await expect(kind).toHaveValue('second')

      await kind.fill('')
      // Typed after it, so whatever the host handed back has been read.
      await page.locator('input[name="items.1.detail"]').fill('Changed')
      await expect(kind).toHaveValue('')
    })
  }

  test('send the values they were given', async ({ page }) => {
    await pickPreset(page, '/')

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(page.locator('pre code')).toContainText('"kind": "second"')
    await expect(page.locator('pre code')).not.toContainText('"auto"')
  })
})
