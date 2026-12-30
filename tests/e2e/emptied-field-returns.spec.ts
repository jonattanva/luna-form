import { expect, test, type Page } from '@playwright/test'
import { captureValueChanges } from './support/value-changes'
import { inject } from './support/inject'

// What somebody took out of a field stays out: emptied by hand, taken by an
// undo, or gone with a rule that hid the field. On `/reactive`, a controlled
// host, `host.blank: 'missing'` drops the key of a field reported empty and
// `host.holdEcho` answers only when `window.__lunaEcho` says so, oldest report
// first. `window.__lunaWrite` is the host writing values of its own.

type Host = Window & {
  __lunaEcho?: () => number
  __lunaWrite?: (values: Record<string, unknown>) => void
}

const MARKER = { label: 'Marker', name: 'marker', type: 'input/text' }

// Ticked, it hides `size`.
const TOGGLE = {
  event: {
    change: [
      {
        action: 'state',
        state: { hidden: true },
        target: 'size',
        when: { operator: 'eq', value: true },
      },
    ],
  },
  label: 'Without size',
  name: 'without',
  type: 'checkbox',
}

async function open(
  page: Page,
  route: '/' | '/reactive',
  fields: readonly object[],
  rest: Record<string, unknown> = {}
) {
  await inject(
    page,
    JSON.stringify({ ...rest, sections: [{ fields: [MARKER, ...fields] }] })
  )
  await page.goto(route)
  await expect(page.locator('input[name="marker"]')).toBeVisible()
}

let writes = 0

// Writes `values` as the host, by code, and waits until the form has read them.
async function write(page: Page, values: Record<string, unknown>) {
  const marker = `w${++writes}`
  await page.evaluate((written) => (window as Host).__lunaWrite?.(written), {
    ...values,
    marker,
  })
  await expect(page.locator('input[name="marker"]')).toHaveValue(marker)
}

// Every report the host held back, handed one at a time.
async function answerAll(page: Page) {
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => requestAnimationFrame(() => resolve(true)))
    while ((window as Host).__lunaEcho?.()) {
      await frame()
    }
  })
  await write(page, {})
}

test.describe('What is taken out of a field', { tag: ['@e2e'] }, () => {
  const size = (page: Page) => page.locator('form input[name="size"]')

  // The blank the host opened with says nothing of the one somebody left: with
  // no key for it, the host has stored that one, and not taken it back.
  test('stays out when the host drops the blank it opened with', async ({
    page,
  }) => {
    await open(
      page,
      '/reactive',
      [{ defaultValue: 'M', label: 'Size', name: 'size', type: 'input/text' }],
      { host: { blank: 'missing', nested: true }, value: { size: null } }
    )
    await expect(size(page)).toHaveValue('M')

    await size(page).fill('')
    await write(page, {})

    await expect(size(page)).toHaveValue('')
  })

  // A picker says with `null` that nothing is picked.
  for (const route of ['/', '/reactive'] as const) {
    test(`stays out of a picker that reports nothing as null on ${route}`, async ({
      page,
    }) => {
      await open(page, route, [
        {
          defaultValue: 'America/Bogota',
          label: 'Zone',
          name: 'zone',
          type: 'select/timezone',
        },
      ])
      const zone = page.getByRole('combobox', { name: 'Zone' })
      await expect(zone).toHaveValue('Bogota')

      await zone.fill('')
      await zone.press('Tab')
      await page.getByRole('button', { name: 'Submit' }).click()

      const sent = page.locator('pre code').first()
      await expect(sent).toContainText('"zone": ""')
    })
  }

  // The host opens the form the next time with what it was told of it.
  for (const [from, defaultValue, value] of [
    ['its default', 'America/Bogota', {}],
    ['a value of the host', 'Europe/Madrid', { zone: 'America/Bogota' }],
  ] as const) {
    test(`stays out of a picker that opened on ${from} when the form opens again`, async ({
      context,
      page,
    }) => {
      const field = {
        defaultValue,
        label: 'Zone',
        name: 'zone',
        type: 'select/timezone',
      }
      const changes = captureValueChanges(page)
      await open(page, '/reactive', [field], { value })
      const zone = page.getByRole('combobox', { name: 'Zone' })
      await expect(zone).toHaveValue('Bogota')

      await zone.fill('')
      await zone.press('Tab')
      await expect
        .poll(() => changes)
        .toMatchObject([{ name: 'zone', source: 'user' }])

      const next = await context.newPage()
      const [{ value: told }] = changes
      await open(next, '/reactive', [field], { value: { zone: told } })
      await expect(next.getByRole('combobox', { name: 'Zone' })).toHaveValue('')
    })
  }

  // Put away, a field hears none of the host's answers: the change taken back
  // since is no late one.
  test('by an undo stays out when the field that keeps its value is shown again', async ({
    page,
  }) => {
    await open(
      page,
      '/reactive',
      [
        TOGGLE,
        {
          advanced: { keepValue: true },
          label: 'Size',
          name: 'size',
          type: 'input/text',
        },
      ],
      { host: { holdEcho: true }, value: { size: 'start' } }
    )
    const toggle = page.getByRole('checkbox', { name: /Without size/ })
    await size(page).fill('one')
    await size(page).fill('two')
    await toggle.click()
    await expect(size(page)).toBeHidden()

    await answerAll(page)
    await write(page, { size: 'one' })
    await toggle.click()
    await expect(size(page)).toBeVisible()

    await expect(size(page)).toHaveValue('one')
  })

  test('by a hide stays out when the host answers after the field is shown again', async ({
    page,
  }) => {
    await open(
      page,
      '/reactive',
      [TOGGLE, { label: 'Size', name: 'size', type: 'input/text' }],
      { host: { holdEcho: true, nested: true }, value: { size: 'XL' } }
    )
    const toggle = page.getByRole('checkbox', { name: /Without size/ })
    await expect(size(page)).toHaveValue('XL')
    await toggle.click()
    await expect(size(page)).toHaveCount(0)
    await toggle.click()
    await expect(size(page)).toBeVisible()

    await answerAll(page)

    await expect(size(page)).toHaveValue('', { timeout: 2000 })
  })

  for (const [who, route, host] of [
    ['hands nothing back', '/', {}],
    ['does not listen', '/reactive', { listens: false }],
  ] as const) {
    for (const [what, defaultValue, shown] of [
      ['stays out', undefined, ''],
      ['makes way for the default', 'M', 'M'],
    ] as const) {
      test(`by a hide ${what} when the host ${who}`, async ({ page }) => {
        const field = { label: 'Size', name: 'size', type: 'input/text' }
        const fields = [TOGGLE, { ...field, defaultValue }]
        await open(page, route, fields, { host, value: { size: 'XL' } })
        const toggle = page.getByRole('checkbox', { name: /Without size/ })
        await expect(size(page)).toHaveValue('XL')
        await toggle.click()
        await expect(size(page)).toHaveCount(0)

        await toggle.click()

        await expect(size(page)).toHaveValue(shown)
      })
    }
  }
})
