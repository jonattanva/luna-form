import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'

declare global {
  interface Window {
    // What the address showed in each frame it was on screen. See `record`.
    __addressFrames?: string[]
    // Declared by `input/resource` in the editor, which the test cannot import.
    __lunaResourceLoads?: Record<string, number>
    // Put there by `/reactive`. See `agent-tools.spec.ts`.
    __lunaTools?: Readonly<{
      call: (name: string, input: object) => Promise<Record<string, object>>
    }>
  }
}

test.describe('A kept field swapped out and back', { tag: ['@e2e'] }, () => {
  // Two fields that are two views of one thing, which a radio swaps between:
  // the case `advanced.keepValue` is written for. `address` is a control that
  // does work of its own when it mounts and keeps the result in its own state
  // (`input/resource` in the editor), so whether it was put away or dropped
  // shows in what it holds, not only in the value the form kept for it.
  //
  // `endpoint` is the other view, and what is asked of it is that being put away
  // takes it out of the form as completely as being dropped did.
  const definition = (
    options: Readonly<{
      column?: boolean
      host?: Record<string, unknown>
      required?: boolean
      // The address alone in a section of its own, which hides with it.
      section?: boolean
    }> = {}
  ) => {
    const endpoint = {
      advanced: { keepValue: true },
      label: 'Endpoint',
      name: 'endpoint',
      type: 'input/text',
      ...(options.required ? { required: true } : {}),
    }
    const address = {
      advanced: { keepValue: true },
      hidden: true,
      label: 'Address',
      name: 'address',
      type: 'input/resource',
    }
    return JSON.stringify({
      ...(options.host ? { host: options.host } : {}),
      sections: [
        {
          fields: [
            {
              event: {
                change: [
                  {
                    action: 'state',
                    state: { hidden: true },
                    target: 'endpoint',
                    when: 'private',
                  },
                  {
                    action: 'state',
                    state: { hidden: false },
                    target: 'address',
                    when: 'private',
                  },
                ],
              },
              label: 'Security',
              name: 'security',
              source: [
                { label: 'Public', value: 'public' },
                { label: 'Private', value: 'private' },
              ],
              type: 'radio',
            },
            options.column
              ? { advanced: { cols: 2 }, fields: [endpoint], type: 'column' }
              : endpoint,
            ...(options.section ? [] : [address]),
          ],
        },
        ...(options.section ? [{ fields: [address] }] : []),
      ],
    })
  }

  const address = (page: Page) => page.locator('input[name="address"]')

  const choose = async (page: Page, option: 'Public' | 'Private') => {
    await page.getByRole('radio', { name: option, exact: true }).click()
    await expect(
      page.getByRole('radio', { name: option, exact: true })
    ).toBeChecked()
  }

  // What the address shows in every frame from here on while it is on
  // screen: a frame between the click and the control's own work coming back
  // is what the person sees flash empty.
  const record = (page: Page) =>
    page.evaluate(() => {
      const frames: string[] = []
      const tick = () => {
        const input = document.querySelector<HTMLInputElement>(
          'input[name="address"]'
        )
        if (input?.checkVisibility()) {
          frames.push(input.value)
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
      window.__addressFrames = frames
    })

  const frames = (page: Page) =>
    page.evaluate(() => window.__addressFrames ?? [])

  const loads = (page: Page) =>
    page.evaluate(() => window.__lunaResourceLoads?.address ?? 0)

  for (const [where, section] of [
    ['beside the field it swaps with', false],
    ['alone in a section that hides with it', true],
  ] as const) {
    test(`keeps the state of a custom input through a hide, ${where}`, async ({
      page,
    }) => {
      await inject(page, definition({ section }))
      await page.goto('/reactive')

      await choose(page, 'Private')
      await expect(address(page)).toHaveValue('address-1')

      await choose(page, 'Public')
      await expect(address(page)).toBeHidden()

      await record(page)
      await choose(page, 'Private')
      await expect(address(page)).toBeVisible()
      // Settled: a control that came back new is busy until its work is done.
      await expect(address(page)).toHaveAttribute('aria-busy', 'false')

      // Came back with what it held: not one frame empty, and its work done
      // once, when it first appeared.
      expect(await frames(page)).not.toContain('')
      expect(await loads(page)).toBe(1)
      await expect(address(page)).toHaveValue('address-1')
    })
  }

  test('does no work of its own while it is hidden', async ({ page }) => {
    await page.clock.install()
    await inject(page, definition())
    await page.goto('/reactive')

    // Hidden from the start: nothing to keep yet, so not mounted at all, and
    // nothing done.
    await expect(address(page)).toHaveCount(0)
    await page.clock.runFor(2000)
    expect(await loads(page)).toBe(0)

    await choose(page, 'Private')
    await page.clock.runFor(1000)
    await expect(address(page)).toHaveValue('address-1')
    expect(await loads(page)).toBe(1)

    // Put away once it has been shown: mounted, hidden, and doing nothing
    // however long it stays that way.
    await choose(page, 'Public')
    await expect(address(page)).toHaveCount(1)
    await expect(address(page)).toBeHidden()
    await page.clock.runFor(2000)
    expect(await loads(page)).toBe(1)
  })

  test('leaves a field it puts away out of what is read aloud', async ({
    page,
  }) => {
    await inject(page, definition())
    await page.goto('/reactive')
    await expect(page.getByRole('textbox', { name: 'Endpoint' })).toHaveCount(1)

    await choose(page, 'Private')
    await expect(page.locator('input[name="endpoint"]')).toHaveCount(1)
    await expect(page.getByRole('textbox', { name: 'Endpoint' })).toHaveCount(0)
  })

  // What the form sends, read off the request to the action: the page shows
  // the last answer until the new one renders.
  const submitted = async (page: Page) => {
    const request = page.waitForRequest((sent) => sent.method() === 'POST')
    await page.getByRole('button', { name: 'Submit' }).click()
    const body = (await request).postData() ?? ''
    await expect(page.getByText('Form submitted successfully')).toBeVisible()
    return body
  }

  for (const [checked, host] of [
    ['checks what it sends', undefined],
    ['hands the action FormData as it is', { validateOnSubmit: false }],
  ] as const) {
    test(`sends nothing of a field it puts away, when it ${checked}`, async ({
      page,
    }) => {
      await inject(page, definition({ host }))
      await page.goto('/reactive')
      await page.locator('input[name="endpoint"]').fill('https://kept.example')
      await choose(page, 'Private')
      await expect(address(page)).toHaveValue('address-1')

      const body = await submitted(page)
      expect(body).toContain('address-1')
      expect(body).not.toContain('kept.example')
    })
  }

  test('holds the submit to no rule of a field it puts away', async ({
    page,
  }) => {
    await inject(page, definition({ required: true }))
    await page.goto('/reactive')
    await choose(page, 'Private')
    await expect(address(page)).toHaveValue('address-1')

    const body = await submitted(page)
    expect(body).not.toContain('endpoint')
  })

  test('takes the errors of a field it puts away, and checks it again once shown', async ({
    page,
  }) => {
    await inject(page, definition({ required: true }))
    await page.goto('/reactive')
    const endpoint = page.locator('input[name="endpoint"]')
    await choose(page, 'Public')

    await page.getByRole('button', { name: 'Submit' }).click()
    await expect(endpoint).toHaveAttribute('aria-invalid', 'true')

    await choose(page, 'Private')
    await expect(endpoint).toBeHidden()
    await choose(page, 'Public')
    await expect(endpoint).toBeVisible()
    await expect(endpoint).not.toHaveAttribute('aria-invalid', 'true')

    await page.getByRole('button', { name: 'Submit' }).click()
    await expect(endpoint).toHaveAttribute('aria-invalid', 'true')
  })

  test('tells an agent a field it puts away is hidden', async ({ page }) => {
    await inject(page, definition())
    await page.goto('/reactive')
    await page.locator('input[name="endpoint"]').fill('https://kept.example')
    await choose(page, 'Private')
    await expect(address(page)).toHaveValue('address-1')

    const read = await page.evaluate(() =>
      window.__lunaTools!.call('preview_read', {})
    )
    expect(read).toMatchObject({ hidden: ['endpoint'] })
    expect(read).not.toHaveProperty('values.endpoint')
  })

  test('takes a column out of the layout when all it holds is put away', async ({
    page,
  }) => {
    await inject(page, definition({ column: true }))
    await page.goto('/reactive')
    const column = page.locator('[data-slot="column"]').locator('..')
    await expect(column).toBeVisible()

    await choose(page, 'Private')
    await expect(page.locator('input[name="endpoint"]')).toHaveCount(1)
    await expect(column).toBeHidden()

    await choose(page, 'Public')
    await expect(column).toBeVisible()
  })
})
