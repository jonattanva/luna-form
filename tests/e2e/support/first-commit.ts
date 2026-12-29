import { expect, type Page } from '@playwright/test'

/**
 * Runs `act` inside the page in the first moment React has taken over one of
 * the elements `selector` finds: right after the commit that did, before the
 * effects of that commit run. That is the earliest a person or a test could
 * reach it, made deterministic instead of left to timing.
 *
 * React calls the devtools hook on every commit, in development and production
 * builds alike, before it runs that commit's passive effects; a microtask runs
 * before them too. `expectActedOnCommit` waits until `act` has run.
 *
 * `act` is sent to the page as text, so it closes over nothing out here.
 */
export async function onFirstCommit(
  page: Page,
  selector: string,
  act: (element: HTMLElement) => void
) {
  await page.addInitScript({
    content: `(${install.toString()})(${JSON.stringify(selector)}, ${act.toString()})`,
  })
}

export async function expectActedOnCommit(page: Page) {
  await expect(page.locator('html')).toHaveAttribute(
    'data-acted-on-commit',
    'true'
  )
}

function install(selector: string, act: (element: HTMLElement) => void) {
  const isHydrated = (element: Element) =>
    Object.keys(element).some((key) => key.startsWith('__reactProps$'))

  let acted = false
  const actOnce = () => {
    if (acted) {
      return
    }
    const element = Array.from(
      document.querySelectorAll<HTMLElement>(selector)
    ).find(isHydrated)
    if (element) {
      acted = true
      document.documentElement.dataset.actedOnCommit = 'true'
      act(element)
    }
  }

  const renderers = new Map<number, object>()
  Object.defineProperty(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', {
    configurable: true,
    value: {
      renderers,
      supportsFiber: true,
      isDisabled: false,
      inject(renderer: object) {
        const id = renderers.size + 1
        renderers.set(id, renderer)
        return id
      },
      checkDCE() {},
      onScheduleFiberRoot() {},
      onCommitFiberRoot() {
        queueMicrotask(actOnce)
      },
      onCommitFiberUnmount() {},
      onPostCommitFiberRoot() {},
    },
  })
}
