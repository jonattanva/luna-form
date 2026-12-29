import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

// A change a `change` event makes reaches `onValueChange` as `event`, and
// `cause` says what set that event off: which field, and whether a person, an
// agent, the form opening or the host moved it. A rule can set off another, so
// the cause is the one at the start of the chain, however many fields the
// chain went through on the way. These cases watch the reports from outside,
// as a host would, and ask each one where it came from.

type Cause = { name: string; source: string }
type Report = { name: string; source: string; value?: unknown; cause?: Cause }

type Tools = Readonly<{
  call: (name: string, input: object) => Promise<unknown>
}>

// Every report `/reactive` logs, in the order it logged them.
function captureReports(page: Page): () => Promise<Report[]> {
  const reports: Array<Promise<Report>> = []
  page.on('console', (message) => {
    const input = message.args()[1]
    if (message.text().startsWith('Form values changed:') && input) {
      reports.push(input.jsonValue())
    }
  })
  return () => Promise.all(reports)
}

// What the last report a rule made for `name` says set it off, or why there
// is nothing to read.
async function causeOf(read: () => Promise<Report[]>, name: string) {
  const reports = await read()
  const report = reports.findLast(
    (report) => report.name === name && report.source === 'event'
  )
  if (!report) {
    return 'no report'
  }
  return report.cause ?? 'no cause'
}

async function open(page: Page, form: object) {
  await inject(page, JSON.stringify(form))
  await page.goto('/reactive')
}

// `a` copies what it holds into `b`, and `b` holding `hide` hides `c` and
// takes its value. A chain of two rules, the second of which runs because the
// first wrote.
const chain = (value?: Record<string, string>) => ({
  sections: [
    {
      fields: [
        {
          label: 'A',
          name: 'a',
          type: 'input/text',
          event: { change: [{ action: 'value', value: { b: '{value}' } }] },
        },
        {
          label: 'B',
          name: 'b',
          type: 'input/text',
          event: {
            change: [
              {
                action: 'state',
                target: 'c',
                state: { hidden: true },
                when: 'hide',
              },
            ],
          },
        },
        { label: 'C', name: 'c', type: 'input/text' },
      ],
    },
  ],
  ...(value ? { value } : {}),
})

// A row whose `kind` writes its `detail`, and starts out as `auto`: a row that
// appears runs the rule at once.
const ROWS = [{ kind: 'hide', detail: 'D' }, { kind: 'second' }]
const ITEMS = {
  label: 'Items',
  name: 'items',
  type: 'list',
  fields: [
    {
      label: 'Kind',
      name: 'kind',
      type: 'input/text',
      defaultValue: 'auto',
      event: {
        change: [
          { action: 'value', value: { 'items/detail': '{value} detail' } },
        ],
      },
    },
    { label: 'Detail', name: 'detail', type: 'input/text' },
  ],
}

// Rows come from a preset that only acts, or from a person adding one.
const preset = (list: typeof ITEMS, rows: object[]) => ({
  sections: [
    {
      fields: [
        {
          label: 'Preset',
          name: 'preset',
          type: 'select',
          advanced: { transient: true },
          source: [{ label: 'One', value: 'one', rows }],
          event: {
            change: [{ action: 'value', value: { [list.name]: '{rows}' } }],
          },
        },
        list,
      ],
    },
  ],
})
const rows = preset(ITEMS, ROWS)

// The same rows, in a list of the only row of another.
const nested = preset(
  { label: 'Groups', name: 'groups', type: 'list', fields: [ITEMS] },
  [{ items: ROWS }]
)

// `mode` holding `advanced` shows `extra`, hidden until then, which starts out
// as `auto` and writes it into `note`: a field that appears runs its rule at
// once.
const shown = {
  sections: [
    {
      fields: [
        {
          label: 'Mode',
          name: 'mode',
          type: 'select',
          source: [
            { label: 'Simple', value: 'simple' },
            { label: 'Advanced', value: 'advanced' },
          ],
          event: {
            change: [
              {
                action: 'state',
                target: 'extra',
                state: { hidden: false },
                when: 'advanced',
              },
            ],
          },
        },
        {
          label: 'Extra',
          name: 'extra',
          type: 'input/text',
          hidden: true,
          defaultValue: 'auto',
          event: {
            change: [{ action: 'value', value: { note: '{value} note' } }],
          },
        },
        { label: 'Note', name: 'note', type: 'input/text' },
      ],
    },
  ],
}

test.describe('What set off a change an event made', { tag: ['@e2e'] }, () => {
  test('names the field a person typed in, through the whole chain', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, chain())
    await page.locator('input[name="c"]').fill('typed')

    await page.locator('input[name="a"]').fill('hide')

    await expect
      .poll(() => causeOf(read, 'b'))
      .toEqual({ name: 'a', source: 'user' })
    await expect
      .poll(() => causeOf(read, 'c'))
      .toEqual({ name: 'a', source: 'user' })
  })

  test('names an agent that wrote the field', async ({ page }) => {
    const read = captureReports(page)
    await open(page, chain())
    await page.waitForFunction(() => '__lunaTools' in window)
    await page.locator('input[name="c"]').fill('typed')

    await page.evaluate(() =>
      (window as Window & { __lunaTools?: Tools }).__lunaTools!.call(
        'preview_fill',
        { a: 'hide' }
      )
    )

    await expect
      .poll(() => causeOf(read, 'b'))
      .toEqual({ name: 'a', source: 'agent' })
    await expect
      .poll(() => causeOf(read, 'c'))
      .toEqual({ name: 'a', source: 'agent' })
  })

  test('names the form opening for what a saved value sets off', async ({
    page,
  }) => {
    const read = captureReports(page)

    await open(page, chain({ a: 'show', c: 'saved' }))

    await expect
      .poll(() => causeOf(read, 'b'))
      .toEqual({ name: 'a', source: 'mount' })
  })

  test('names the host for what a value it wrote sets off', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, chain())
    await page.waitForFunction(() => '__lunaWrite' in window)
    await page.locator('input[name="c"]').fill('typed')

    await page.evaluate(() =>
      (
        window as Window & {
          __lunaWrite?: (values: Record<string, unknown>) => void
        }
      ).__lunaWrite!({ b: 'hide' })
    )

    await expect
      .poll(() => causeOf(read, 'c'))
      .toEqual({ name: 'b', source: 'host' })
  })

  test('names the host for what a value it puts back sets off', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, chain())
    await page.waitForFunction(() => '__lunaWrite' in window)
    await page.locator('input[name="b"]').fill('show')
    await page.locator('input[name="c"]').fill('typed')

    await page.evaluate(() =>
      (
        window as Window & {
          __lunaWrite?: (values: Record<string, unknown>) => void
        }
      ).__lunaWrite!({ b: 'hide' })
    )

    await expect(page.locator('input[name="c"]')).toBeHidden()
    await expect
      .poll(() => causeOf(read, 'c'))
      .toEqual({ name: 'b', source: 'host' })
  })

  test('names the field a person picked for rows a rule assigned', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, rows)

    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: 'One', exact: true }).click()

    await expect
      .poll(() => causeOf(read, 'items'))
      .toEqual({ name: 'preset', source: 'user' })
    await expect
      .poll(() => causeOf(read, 'items.0.detail'))
      .toEqual({ name: 'preset', source: 'user' })
    await expect(page.locator('input[name="items.1.detail"]')).toHaveValue(
      'second detail'
    )
    await expect
      .poll(() => causeOf(read, 'items.1.detail'))
      .toEqual({ name: 'preset', source: 'user' })
  })

  // The list inside is told of its rows before it takes them, and what it is
  // told is not the host putting them there.
  test('names the field a person picked for rows a rule assigned to a list in a row', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, nested)

    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: 'One', exact: true }).click()

    await expect(
      page.locator('input[name="groups.0.items.1.detail"]')
    ).toHaveValue('second detail')
    await expect
      .poll(() => causeOf(read, 'groups.0.items.1.detail'))
      .toEqual({ name: 'preset', source: 'user' })
  })

  test('names the field a person picked for what a field it shows sets off', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, shown)

    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: 'Advanced', exact: true }).click()

    await expect(page.locator('input[name="note"]')).toHaveValue('auto note')
    await expect
      .poll(() => causeOf(read, 'note'))
      .toEqual({ name: 'mode', source: 'user' })
  })

  test('names the list for what a row added by hand sets off', async ({
    page,
  }) => {
    const read = captureReports(page)
    await open(page, rows)
    await expect
      .poll(() => causeOf(read, 'items.0.detail'))
      .toEqual({ name: 'items.0.kind', source: 'mount' })

    await page.getByRole('button', { name: 'Add item', exact: true }).click()

    await expect
      .poll(() => causeOf(read, 'items.1.detail'))
      .toEqual({ name: 'items', source: 'user' })
  })
})
