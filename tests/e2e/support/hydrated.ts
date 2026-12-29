import { test, type Page } from '@playwright/test'

/**
 * Opens `/hydrated`, whose form the server draws, on `definition`. Resolves
 * with the HTML on screen, whether or not the page's code has arrived.
 */
export async function openHydrated(page: Page, definition: object) {
  await page.context().addCookies([
    {
      name: 'luna-editor-code',
      url: test.info().project.use.baseURL,
      value: encodeURIComponent(JSON.stringify(definition)),
    },
  ])
  // Not the `load` event, which waits for the code.
  await page.goto('/hydrated', { waitUntil: 'domcontentloaded' })
}

/**
 * Holds the page's code back, as a slow connection does, until the function it
 * returns lets it in. That one resolves once the page is alive.
 */
export async function holdCode(page: Page) {
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/_next/static/**/*.js', async (route) => {
    await released
    await route.continue()
  })

  return async () => {
    release()
    await page.waitForFunction(() => '__lunaTools' in window)
  }
}
