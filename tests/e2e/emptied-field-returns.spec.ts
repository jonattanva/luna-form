import { expect, test, type Page } from '@playwright/test'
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

  // Audit BUG-ED6: the host held a blank for the field and stores the emptied
  // one as no key at all. That answer is read as a reset, and the default comes
  // back over what was just deleted. Drop .fail once fixed.
  test.fail(
    'stays out when the host drops the blank it was holding',
    async ({ page }) => {
      await open(
        page,
        '/reactive',
        [
          {
            defaultValue: 'M',
            label: 'Size',
            name: 'size',
            type: 'input/text',
          },
        ],
        { host: { blank: 'missing', nested: true }, value: { size: null } }
      )
      await expect(size(page)).toHaveValue('M')

      await size(page).fill('')
      await write(page, {})

      await expect(size(page)).toHaveValue('', { timeout: 2000 })
    }
  )

  // Audit BUG-ED11: a picker says nothing is picked with `null`, and the default
  // comes back over what was taken out. The same picker with no default stays
  // empty. Drop .fail once fixed.
  test.fail(
    'stays out of a picker that reports nothing as null',
    async ({ page }) => {
      await open(page, '/', [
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
      await expect(page.getByText('Form submitted successfully')).toBeVisible()

      const result = page.locator('pre code').first()
      await expect(result).not.toContainText('America/Bogota', {
        timeout: 2000,
      })
    }
  )

  // Audit BUG-ED4: a field that keeps its value was put away while the host had
  // yet to answer. The host caught up and then took a change back, and the field
  // shows what it held before that. Drop .fail once fixed.
  test.fail(
    'by an undo stays out when the field that keeps its value is shown again',
    async ({ page }) => {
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

      await expect(size(page)).toHaveValue('one', { timeout: 2000 })
    }
  )

  // Audit BUG-ED10: a field a rule hides, shown again before the host has
  // answered, takes back what the hide took out, and keeps it once the host has
  // answered everything and holds nothing. Drop .fail once fixed.
  test.fail(
    'by a hide stays out when the host answers after the field is shown again',
    async ({ page }) => {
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
    }
  )
})
