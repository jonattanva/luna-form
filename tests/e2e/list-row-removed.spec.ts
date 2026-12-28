import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

// What somebody who does not see the screen, or does not use a mouse, is left
// with when a row goes or comes back.

type Host = Window & {
  __lunaWrite?: (values: Record<string, unknown>) => void
}

const ROWS = [
  { mail: 'one@site.com' },
  { mail: 'wrong' },
  { mail: 'three@site.com' },
]

async function open(page: Page) {
  await inject(
    page,
    JSON.stringify({
      host: { nested: true },
      sections: [
        {
          fields: [
            { label: 'Marker', name: 'marker', type: 'input/text' },
            {
              advanced: { length: { min: 0 } },
              fields: [{ label: 'Mail', name: 'mail', type: 'input/email' }],
              label: 'Items',
              name: 'items',
              type: 'list',
            },
          ],
        },
      ],
      value: { items: ROWS },
    })
  )
  await page.goto('/reactive')
  await expect(mail(page, 2)).toBeVisible()
}

function mail(page: Page, position: number) {
  return page.locator(`form input[name="items.${position}.mail"]`)
}

function remove(page: Page, position: number) {
  return page.getByRole('button', { name: `Remove Items item ${position}` })
}

test.describe('A row removed from a list', { tag: ['@e2e'] }, () => {
  // Audit U-ED1: the button pressed goes with the row and the focus with it, to
  // the page, so the next Tab starts from the top. Drop .fail once fixed.
  test.fail('leaves the focus inside the list', async ({ page }) => {
    await open(page)

    await remove(page, 2).press('Enter')
    await expect(mail(page, 2)).toHaveCount(0)

    await expect(page.locator('form :focus')).toHaveCount(1, { timeout: 2000 })
  })

  // Audit U-ED2: the message of the row removed waits under its position, and
  // once the row is back it is the valid address that is announced as wrong.
  // Drop .fail once fixed.
  test.fail('takes its error along when it is put back', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: 'Submit' }).click()
    await expect(mail(page, 1)).toHaveAttribute('aria-invalid', 'true')

    await remove(page, 1).click()
    await expect(mail(page, 2)).toHaveCount(0)
    await expect(mail(page, 0)).toHaveAttribute('aria-invalid', 'true')
    await page.evaluate((items) => {
      ;(window as Host).__lunaWrite?.({ items, marker: 'undone' })
    }, ROWS)
    await expect(page.locator('input[name="marker"]')).toHaveValue('undone')
    await expect(mail(page, 0)).toHaveValue('one@site.com')

    await expect(mail(page, 0)).not.toHaveAttribute('aria-invalid', 'true', {
      timeout: 2000,
    })
  })
})
