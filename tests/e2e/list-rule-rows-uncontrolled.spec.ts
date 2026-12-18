import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

// A `value` rule hands a list its rows, and the form keeps each value those
// rows carry, whether the host feeds the value back or leaves the form to hold
// it. `kind` has a default, so a row that lost what it was given would show it.
const FORM = {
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
              label: 'Two rows',
              value: 'two',
              rows: [
                { kind: 'first', detail: 'One' },
                { kind: 'second', detail: 'Two' },
              ],
            },
          ],
          event: { change: [{ action: 'value', value: { items: '{rows}' } }] },
        },
        {
          label: 'Items',
          name: 'items',
          type: 'list',
          fields: [
            {
              label: 'Kind',
              name: 'kind',
              type: 'input/text',
              defaultValue: 'auto',
            },
            { label: 'Detail', name: 'detail', type: 'input/text' },
          ],
        },
      ],
    },
  ],
}

async function pickPreset(page: Page, route: string, host?: object) {
  await inject(page, JSON.stringify({ ...FORM, ...(host ? { host } : {}) }))
  await page.goto(route)
  await page.getByRole('combobox').first().click()
  await page.getByRole('option', { name: 'Two rows', exact: true }).click()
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

  test('take their default when the host empties one', async ({ page }) => {
    await pickPreset(page, '/reactive', { nested: true })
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
    await expect(page.locator('input[name="items.1.kind"]')).toHaveValue('auto')
  })

  test('take their default when the host leaves one out', async ({ page }) => {
    await pickPreset(page, '/reactive', { nested: true })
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

  test('send the values they were given', async ({ page }) => {
    await pickPreset(page, '/')

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    await expect(page.locator('pre code')).toContainText('"kind": "second"')
    await expect(page.locator('pre code')).not.toContainText('"auto"')
  })
})
