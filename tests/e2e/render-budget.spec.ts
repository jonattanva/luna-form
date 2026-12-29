import { expect, test, type Page } from '@playwright/test'
import {
  UNUSED_DEFINITION,
  cachedAtoms,
  conditionalPreviewList,
  countPerKeystroke,
  flat,
  keptBehindToggle,
  nestedGroups,
  nestedPreviewList,
  openScenario,
  plainAndList,
  readCounters,
  resetCounters,
  sectionsWithToggle,
  settle,
  swap,
  timezoneToggle,
  type Counters,
} from './support/render-counters'

/**
 * Render budgets: what a keystroke, a state change or a churned list costs the
 * form, counted rather than timed, on a probed production build.
 *
 *   pnpm benchmark:probes --strict
 *   pnpm run build
 *   pnpm start
 *   pnpm test:render
 *
 * Each budget records the counts the current code produces and fails when they
 * move either way. Up is a regression. Down is an improvement that has to be
 * written down: the PR that makes something cheaper lowers its numbers here,
 * so the budget fails until the change is in -- the failing test first, the
 * fix second. `target` is where the audit of main at 14a90c2 says a count
 * should end up. It is printed when a budget fails and never asserted.
 *
 * The ids are that audit's findings. Every count below was measured on
 * Chromium against `pnpm start`, and repeats exactly between runs.
 */

type Budget = Readonly<{
  id: string
  title: string
  counts: Counters
  target: Counters
  measure: (page: Page) => Promise<Counters>
}>

// A missing counter did not fire, which for a budget is a count of zero.
function pick(from: Counters, keys: string[]): Counters {
  return Object.fromEntries(keys.map((key) => [key, from[key] ?? 0]))
}

type AgentWindow = Window & {
  __lunaTools?: Readonly<{
    call: (name: string, input: object) => Promise<object>
  }>
  __registered?: number
}

// WebMCP as far as a form uses it, counting every tool registered: the form
// only builds and registers its tools where the browser offers it.
function fakeModelContext() {
  const counted = window as AgentWindow
  counted.__registered = 0
  Object.defineProperty(document, 'modelContext', {
    configurable: true,
    value: {
      registerTool: () => {
        counted.__registered = (counted.__registered ?? 0) + 1
      },
    },
  })
}

async function churnRows(page: Page) {
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: 'Add item' }).last().click()
    await settle(page)
  }
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: 'Remove Groups item 2' }).click()
    await settle(page)
  }
}

const BUDGETS: Budget[] = [
  {
    id: 'REN-1',
    title: 'fields filled in earlier stay out of a keystroke',
    // What a field is handed is the array the store holds, so a field the user
    // has touched matches its memo like any other.
    counts: { render: 0 },
    target: { render: 0 },
    measure: async (page) => {
      await openScenario(page, flat(30), '/reactive')
      for (let i = 1; i <= 10; i++) {
        await page.locator(`input[name="field_${i}"]`).fill('x')
      }
      return countPerKeystroke(page, 'field_30')
    },
  },
  {
    id: 'REN-2',
    title: 'a host render stops at the memo of every field',
    // The memo is the outermost layer now, so a render of the form with equal
    // props stops before the field reads anything.
    counts: { wrapper: 0 },
    target: { wrapper: 0 },
    measure: async (page) => {
      await openScenario(page, flat(100), '/reactive')
      return countPerKeystroke(page, 'field_2')
    },
  },
  {
    id: 'REN-3',
    title: 'a definition leaves the fields and their schemas alone',
    // `prepare` answers the same pair of sections and definition with the same
    // array, and a node with no `$ref` under it comes back as itself.
    counts: { render: 0, schema: 0 },
    target: { render: 0, schema: 0 },
    measure: async (page) => {
      await openScenario(page, flat(30, UNUSED_DEFINITION), '/reactive')
      return countPerKeystroke(page, 'field_30')
    },
  },
  {
    id: 'REN-3',
    title: 'a definition leaves the list hand-off to unmount',
    counts: { handoff: 0 },
    target: { handoff: 0 },
    measure: async (page) => {
      await openScenario(page, plainAndList(5, UNUSED_DEFINITION), '/reactive')
      return countPerKeystroke(page, 'plain')
    },
  },
  {
    id: 'REN-4',
    title: 'a keystroke outside a list leaves its rows alone',
    // On the uncontrolled route, so only a row's own subscription could render
    // it. This list declares no preview, so no row has a condition to answer
    // and none of them subscribes at all.
    counts: { rowPreview: 0, liveScan: 0 },
    target: { rowPreview: 0, liveScan: 0 },
    measure: async (page) => {
      await openScenario(page, plainAndList(30), '/')
      return countPerKeystroke(page, 'plain')
    },
  },
  {
    id: 'value-entry-keystroke',
    title: 'a keystroke works out the value entry of the field typed in',
    // A keystroke writes one value, so only the entry of the field typed in
    // has to be worked out again, however many rows the list beside it holds.
    counts: { valueEntry: 1 },
    target: { valueEntry: 1 },
    measure: async (page) => {
      await openScenario(page, plainAndList(30), '/')
      return countPerKeystroke(page, 'plain')
    },
  },
  {
    id: 'live-row-keystroke',
    title: 'a keystroke outside a list asks none of its rows conditions again',
    // Every row reads the values its preview's conditions name, and a keystroke
    // in the field above the list changes none of them.
    counts: { liveRow: 0, liveScan: 0, rowPreview: 0 },
    target: { liveRow: 0, liveScan: 0, rowPreview: 0 },
    measure: async (page) => {
      await openScenario(page, conditionalPreviewList(30), '/')
      return countPerKeystroke(page, 'plain')
    },
  },
  {
    id: 'value-entry-preview-keystroke',
    title: 'a keystroke beside a list with previews works out one value entry',
    // Each closed row reads the values its preview shows, and none of them
    // changes with a keystroke in the field above the rows.
    counts: { valueEntry: 1 },
    target: { valueEntry: 1 },
    measure: async (page) => {
      await openScenario(page, nestedPreviewList(20), '/')
      return countPerKeystroke(page, 'section.0.title')
    },
  },
  {
    id: 'host-entry-keystroke',
    title: 'a keystroke a controlled host hands back works out no entry',
    // The host hands back a record where only the field typed in changed, and
    // that is what the field told it: no entry has to be worked out again,
    // however many rows the list beside it holds.
    counts: { hostEntry: 0 },
    target: { hostEntry: 0 },
    measure: async (page) => {
      await openScenario(page, plainAndList(30), '/reactive')
      return countPerKeystroke(page, 'plain')
    },
  },
  {
    id: 'list-host-keystroke',
    title: 'a keystroke a controlled host hands back leaves a list alone',
    // The host hands the whole record back on every keystroke, and the list is
    // handed it too. It reads it only as it mounts, so a new record is no
    // reason to draw it again.
    counts: { list: 0 },
    target: { list: 0 },
    measure: async (page) => {
      await openScenario(page, plainAndList(30), '/reactive')
      return countPerKeystroke(page, 'plain')
    },
  },
  {
    id: 'host-entry-row-keystroke',
    title: 'a keystroke in a row a nested host hands back works out the list',
    // A host that keeps the rows as objects hands back a new list on every
    // keystroke in one of them, the rows beside it unchanged and the field
    // typed in as it was told: the list's own entry is the one to work out
    // again.
    counts: { hostEntry: 1 },
    target: { hostEntry: 1 },
    measure: async (page) => {
      await openScenario(
        page,
        plainAndList(30, { host: { nested: true } }),
        '/reactive'
      )
      return countPerKeystroke(page, 'items.5.a')
    },
  },
  {
    id: 'R-FP1',
    title: 'a keystroke in a list row leaves every row alone',
    // On the controlled route, a section holding twenty collapsed questions
    // with a preview. The row typed in follows the keystroke through its own
    // subscriptions, so no row -- that one, its siblings or the section around
    // them -- has to render for it.
    counts: { rowPreview: 0 },
    target: { rowPreview: 0 },
    measure: async (page) => {
      await openScenario(page, nestedPreviewList(20), '/reactive')
      await page.locator('button[aria-expanded="false"]').first().click()
      return countPerKeystroke(page, 'section.0.field.0.label')
    },
  },
  {
    id: 'description-row-removed',
    title: 'removing a row leaves the descriptions in the others alone',
    // Every row below the one removed moves up, and its fields go by another
    // name in the host's record. A description only follows its field's value
    // when it has a `{value}` to write it in, and none of these has.
    counts: { description: 0 },
    target: { description: 0 },
    measure: async (page) => {
      await openScenario(page, plainAndList(30), '/reactive')
      await resetCounters(page)
      await page
        .getByRole('button', { name: 'Remove Items item 1', exact: true })
        .click()
      await page
        .locator('input[name="items.29.a"]')
        .waitFor({ state: 'detached' })
      await settle(page)
      return readCounters(page)
    },
  },
  {
    id: 'REN-5',
    title: 'one state change renders only the guard it concerns',
    counts: { guard: 1 },
    target: { guard: 1 },
    measure: async (page) => {
      await openScenario(page, sectionsWithToggle(20), '/')
      await resetCounters(page)
      await page.getByRole('checkbox', { name: /Toggle/ }).click()
      // Wait for the last section to go, so the one render counted is the one
      // that hides it rather than a count taken before anything happened.
      await page.locator('input[name="f20"]').waitFor({ state: 'detached' })
      await settle(page)
      return readCounters(page)
    },
  },
  {
    id: 'KEEP-1',
    title: 'a kept field that was never shown costs nothing on mount',
    // Fifty textareas that keep their value, hidden from the start. Nothing is
    // put away until it has been shown -- there is no state to keep -- so the
    // form mounts the checkbox and nothing else, as if they did not keep it.
    counts: { render: 1, schema: 1 },
    target: { render: 1, schema: 1 },
    measure: async (page) => {
      await openScenario(page, keptBehindToggle(50), '/')
      return readCounters(page)
    },
  },
  {
    id: 'KEEP-2',
    title: 'putting a kept field away renders none of it',
    // Hidden, a kept field is only wrapped differently: what it renders is the
    // same element it rendered on screen, so none of the fifty renders again.
    counts: { render: 0, schema: 0 },
    target: { render: 0, schema: 0 },
    measure: async (page) => {
      await openScenario(page, keptBehindToggle(50), '/')
      const toggle = page.getByRole('checkbox', { name: /Toggle/ })
      await toggle.click()
      await page.locator('textarea[name="kept_50"]').waitFor()
      await settle(page)
      await resetCounters(page)
      await toggle.click()
      await page
        .locator('textarea[name="kept_50"]')
        .waitFor({ state: 'hidden' })
      await settle(page)
      return readCounters(page)
    },
  },
  {
    id: 'KEEP-3',
    title: 'showing a kept field again renders none of it',
    // Mounted all along: its schema, its state and its element are the ones
    // it had, so showing it is a change of style and not a render.
    counts: { render: 0, schema: 0 },
    target: { render: 0, schema: 0 },
    measure: async (page) => {
      await openScenario(page, keptBehindToggle(50), '/')
      const toggle = page.getByRole('checkbox', { name: /Toggle/ })
      await toggle.click()
      await page.locator('textarea[name="kept_50"]').waitFor()
      await toggle.click()
      await page
        .locator('textarea[name="kept_50"]')
        .waitFor({ state: 'hidden' })
      await settle(page)
      await resetCounters(page)
      await toggle.click()
      await page.locator('textarea[name="kept_50"]').waitFor()
      await settle(page)
      return readCounters(page)
    },
  },
  {
    id: 'REN-6',
    title: 'the timezone list is rebuilt when its field re-renders',
    // Built once for each suggested zone and instant since the library stopped
    // reading the clock: a field that renders again reuses the list.
    counts: { tz: 0 },
    target: { tz: 0 },
    measure: async (page) => {
      await openScenario(page, timezoneToggle, '/')
      await resetCounters(page)
      await page.getByRole('checkbox', { name: /Toggle/ }).click()
      await settle(page)
      return readCounters(page)
    },
  },
  {
    id: 'AGT-1',
    title: 'a keystroke in a form offered to agents registers no tool again',
    // The tools are built from the definition, never from what is typed, and
    // a host render that hands the form equal props leaves them as they are.
    counts: { registered: 0 },
    target: { registered: 0 },
    measure: async (page) => {
      await page.addInitScript(fakeModelContext)
      await openScenario(page, flat(30), '/reactive')
      await page.waitForFunction(
        () => ((window as AgentWindow).__registered ?? 0) > 0
      )
      await page.evaluate(() => {
        ;(window as AgentWindow).__registered = 0
      })
      await countPerKeystroke(page, 'field_30')
      // Past the pause after which a changed definition registers again.
      await page.evaluate(
        () => new Promise((resolve) => setTimeout(resolve, 700))
      )
      return {
        registered: await page.evaluate(
          () => (window as AgentWindow).__registered ?? 0
        ),
      }
    },
  },
  {
    id: 'AGT-2',
    title: 'an agent filling a hundred fields renders the form once',
    // Every value of a round is written in the same task, so React commits
    // them together: the form renders once, and no field outside its own
    // subscriptions renders at all.
    counts: { guard: 1, prepare: 1, render: 0, wrapper: 0 },
    target: { guard: 1, prepare: 1, render: 0, wrapper: 0 },
    measure: async (page) => {
      await openScenario(page, flat(100), '/reactive')
      await page.waitForFunction(() => '__lunaTools' in window)
      await resetCounters(page)
      const result = await page.evaluate(() =>
        (window as AgentWindow).__lunaTools?.call(
          'preview_fill',
          Object.fromEntries(
            Array.from({ length: 100 }, (_, i) => [`field_${i + 1}`, 'x'])
          )
        )
      )
      // A fill that wrote nothing would render nothing, and pass.
      const applied = (result as { applied?: string[] } | undefined)?.applied
      if (applied?.length !== 100) {
        throw new Error(`The fill wrote ${applied?.length ?? 0} of 100 fields`)
      }
      await settle(page)
      return readCounters(page)
    },
  },
  {
    id: 'SOB-1',
    title: 'no atom outlives the definition it was made for',
    // Ten definitions of ten fields each. Nothing caches an atom by name any
    // more, so there is nothing left to count.
    counts: { atoms: 0 },
    target: { atoms: 0 },
    measure: async (page) => {
      await openScenario(page, flat(10, {}, 's0'), '/')
      const before = await cachedAtoms(page)
      for (let s = 1; s <= 10; s++) {
        await swap(page, flat(10, {}, `s${s}`))
        await page.locator(`input[name="s${s}_1"]`).waitFor()
        await settle(page)
      }
      return { atoms: (await cachedAtoms(page)) - before }
    },
  },
  {
    id: 'SOB-1',
    title: 'no atom outlives the row it was made for',
    // Two more rounds of adding and removing ten rows, after a first one has
    // reached every position: what grew by stable id is gone with the families.
    counts: { atoms: 0 },
    target: { atoms: 0 },
    measure: async (page) => {
      await openScenario(page, nestedGroups, '/')
      await churnRows(page)
      const afterFirstRound = await cachedAtoms(page)
      await churnRows(page)
      await churnRows(page)
      return { atoms: (await cachedAtoms(page)) - afterFirstRound }
    },
  },
]

test.describe('Render budgets', { tag: ['@render'] }, () => {
  // A budget read off the wrong build passes or fails for the wrong reason:
  // no probes counts nothing, and development doubles `render` and `schema`.
  test('counts come from a probed production build', async ({ page }) => {
    await openScenario(page, flat(30), '/reactive')
    const counters = await readCounters(page)
    expect(
      counters.render,
      'one inner Field render per field on mount: 0 is an unprobed build, 60 is development'
    ).toBe(30)

    const alive = pick(counters, [
      'schema',
      'wrapper',
      'prepare',
      'guard',
      'description',
    ])
    expect(
      Object.values(alive).every((count) => count > 0),
      `every counter that fires on mount has to be alive: ${JSON.stringify(alive)}`
    ).toBe(true)
  })

  for (const budget of BUDGETS) {
    test(`${budget.id}: ${budget.title}`, async ({ page }) => {
      const measured = pick(
        await budget.measure(page),
        Object.keys(budget.counts)
      )
      expect(
        measured,
        `${budget.id} moved. Lower: record the new counts in this budget ` +
          `(target ${JSON.stringify(budget.target)}). Higher: a regression.`
      ).toEqual(budget.counts)
    })
  }
})
