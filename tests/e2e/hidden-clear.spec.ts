import { expect, test, type Page } from '@playwright/test'
import { captureValueChanges, lastEventFor } from './support/value-changes'
import { inject } from './support/inject'

test.describe('Hidden target clearing', { tag: ['@e2e'] }, () => {
  // The clear is only observable from outside, so these run against
  // `/reactive`: the host there holds the values and feeds them back through
  // `value`, which is the arrangement the contract is written for. On a form
  // that keeps nothing, re-showing a field would come up empty either way and
  // the assertions below would pass without meaning anything.
  //
  // Two things vary, and both halves of the matrix matter.
  //
  // HOW the form says "hide":
  //   explicit  a rule whose state is `hidden: true` fires on "hide"
  //   revert    a rule whose state is `hidden: false` fires on "show", and
  //             hiding is what happens when it stops matching and the field
  //             falls back to its static `hidden: true`
  //
  // WHETHER the field survives it: `advanced.keepValue`.
  //
  // The two phrasings are the same act -- "once a `state` action hides a
  // field, the value is gone" (docs/events/change.md) -- so every case here
  // has a twin that must agree with it. A case passing alone means nothing.
  const definition = (mode: 'explicit' | 'revert', keep: boolean) => {
    const rule =
      mode === 'explicit'
        ? `{ "action": "state", "target": ["note", "items"], "state": { "hidden": true }, "when": "hide" }`
        : `{ "action": "state", "target": ["note", "items"], "state": { "hidden": false }, "when": "show" }`

    // Written with LEADING commas so they can sit last in either object.
    const hidden = mode === 'revert' ? `,\n            "hidden": true` : ''

    // `keepValue` lives inside `advanced`, so it cannot be one fragment shared
    // by both fields the way `hidden` is: the note has no `advanced` to join
    // and the list already has one of its own.
    const noteKeep = keep
      ? `,\n            "advanced": { "keepValue": true }`
      : ''
    const listAdvanced = keep
      ? `"advanced": { "length": { "min": 1 }, "keepValue": true }`
      : `"advanced": { "length": { "min": 1 } }`

    return `{
      "sections": [{
        "fields": [
          {
            "label": "Visibility",
            "name": "visibility",
            "type": "select",
            "source": [
              { "label": "Show", "value": "show" },
              { "label": "Hide", "value": "hide" }
            ],
            "event": { "change": [${rule}] }
          },
          {
            "label": "Note",
            "name": "note",
            "type": "input/text"${hidden}${noteKeep}
          },
          {
            "label": "Items",
            "name": "items",
            "type": "list",
            ${listAdvanced},
            "fields": [{ "label": "Value", "name": "value", "type": "input/text" }]${hidden}
          }
        ]
      }]
    }`
  }

  const text = (name: string, rest: object = {}) => ({
    label: name,
    name,
    type: 'input/text',
    ...rest,
  })

  const hidesOn = (when: string, target: string | string[]) => ({
    change: [{ action: 'state', target, state: { hidden: true }, when }],
  })

  const showsOn = (when: string, target: string | string[]) => ({
    change: [{ action: 'state', target, state: { hidden: false }, when }],
  })

  const getSelect = (page: Page) => {
    return page
      .locator('[data-slot="field"]')
      .filter({ hasText: 'Visibility' })
      .getByRole('combobox')
      .first()
  }

  // Returns once the select has finished closing, not when the option is
  // clicked. The popup plays an exit animation before it unmounts, and on
  // unmount Radix hands focus back to the trigger. The field the option
  // reveals is on screen before that, so a `fill` that starts in between
  // focuses the field, loses focus to the closing popup or its trigger, and
  // types into neither: the field stays empty and the form is never told.
  // Under load that window outlasts `toBeVisible`, which is how "keeps an
  // input reverted ... that declares keepValue" failed in Firefox with the
  // value never written.
  //
  // Both waits, because the second is the one that matters: the popup is
  // gone first, and focus comes back a task later.
  const choose = async (page: Page, option: 'Show' | 'Hide') => {
    await getSelect(page).click()
    await page.getByRole('option', { name: option, exact: true }).click()
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(getSelect(page)).toBeFocused()
  }

  const note = (page: Page) => page.locator('input[name="note"]')
  const item = (page: Page) => page.locator('input[name="items.0.value"]')

  const NOTE = 'written by hand'
  const ITEM = 'a row value'

  /**
   * Fill both fields, hide them, show them again.
   *
   * Returns with the fields back on screen, so what the caller asserts is what
   * showing a hidden field again gives you.
   */
  const fillHideShow = async (
    page: Page,
    mode: 'explicit' | 'revert',
    keep = false,
    path = '/reactive'
  ) => {
    await inject(page, definition(mode, keep))
    await page.goto(path)

    if (mode === 'revert') {
      await choose(page, 'Show')
    }

    await expect(note(page)).toBeVisible()
    await note(page).fill(NOTE)
    await item(page).fill(ITEM)

    // What the fields hold before they are hidden. Without this a fill that
    // never landed reads, three steps later, as a value the hide lost -- and
    // every case that expects an empty field passes on it.
    await expect(note(page)).toHaveValue(NOTE)
    await expect(item(page)).toHaveValue(ITEM)

    await choose(page, 'Hide')
    // A field that keeps its value is put away, still mounted and hidden; one
    // that does not is dropped. Either way nothing is left on screen.
    if (keep) {
      await expect(note(page)).toHaveCount(1)
      await expect(note(page)).toBeHidden()
    } else {
      await expect(note(page)).toHaveCount(0)
    }

    await choose(page, 'Show')
    await expect(note(page)).toBeVisible()
  }

  test('clears an input hidden by an explicit rule', async ({ page }) => {
    await fillHideShow(page, 'explicit')
    await expect(note(page)).toHaveValue('')
  })

  test('clears a list hidden by an explicit rule', async ({ page }) => {
    await fillHideShow(page, 'explicit')
    await expect(item(page)).toHaveValue('')
  })

  test('clears an input reverted to its static hidden', async ({ page }) => {
    await fillHideShow(page, 'revert')
    await expect(note(page)).toHaveValue('')
  })

  /**
   * The case the other three were written to catch.
   *
   * `use-input-core` decides what to clear in two branches. An explicit
   * `hidden: true` clears every target it was given; a target reverting to its
   * static hidden is filtered by whether it is hidden at all. That filter used
   * to ask the schema registry alone, which `onMount` fills from the INPUT
   * path only -- a list never registers there, so the filter dropped it and its
   * rows survived a hide that emptied every input beside them.
   *
   * The fix is that the filter now asks both registries, so keep this next to
   * its explicit twin above: the pair is the whole point.
   */
  test('clears a list reverted to its static hidden', async ({ page }) => {
    await fillHideShow(page, 'revert')
    await expect(item(page)).toHaveValue('')
  })

  // The same four, for a field that declares it is put away rather than
  // dropped. `advanced.keepValue` is read off the FIELD, so it has to hold
  // under both phrasings -- which is exactly what the four above stopped
  // taking for granted.

  // A dog has no note.
  const pets = (host: object) =>
    JSON.stringify({
      host,
      sections: [
        {
          fields: [
            {
              label: 'Pets',
              name: 'pets',
              type: 'list',
              fields: [
                text('kind', { event: hidesOn('dog', 'pets/note') }),
                text('note'),
              ],
            },
          ],
        },
      ],
      value: { pets: [{ kind: 'cat', note: 'Sleeps' }] },
    })

  // A row added reports every row of its list, and what a rule cleared in one
  // is no part of that any more.
  test('leaves what it cleared in a row gone when another row is added', async ({
    page,
  }) => {
    await inject(page, pets({ nested: true }))
    await page.goto('/reactive')
    const kind = page.locator('input[name="pets.0.kind"]')
    const petNote = page.locator('input[name="pets.0.note"]')
    await expect(petNote).toHaveValue('Sleeps')
    await kind.fill('dog')
    await expect(petNote).toHaveCount(0)

    await page.getByRole('button', { name: 'Add item' }).click()
    const added = page.locator('input[name="pets.1.note"]')
    await expect(added).toBeVisible()
    await kind.fill('cat')
    await expect(petNote).toBeVisible()

    await added.fill('Mine')
    await expect(added).toHaveValue('Mine')
    await expect(petNote).toHaveValue('')
  })

  // The same before the host has heard of the clear: it still holds the note.
  test('reports a row without what it cleared to a host that has yet to answer', async ({
    page,
  }) => {
    const changes = captureValueChanges(page)
    await inject(page, pets({ holdEcho: true, nested: true }))
    await page.goto('/reactive')
    const petNote = page.locator('input[name="pets.0.note"]')
    await expect(petNote).toHaveValue('Sleeps')
    await page.locator('input[name="pets.0.kind"]').fill('dog')
    await expect(petNote).toHaveCount(0)

    await page.getByRole('button', { name: 'Add item' }).click()
    await expect
      .poll(() => lastEventFor(changes, 'pets')?.value)
      .toEqual([{ kind: 'dog' }, {}])
  })

  test('keeps an input hidden by an explicit rule that declares keepValue', async ({
    page,
  }) => {
    await fillHideShow(page, 'explicit', true)
    await expect(note(page)).toHaveValue(NOTE)
  })

  test('keeps a list hidden by an explicit rule that declares keepValue', async ({
    page,
  }) => {
    await fillHideShow(page, 'explicit', true)
    await expect(item(page)).toHaveValue(ITEM)
  })

  test('keeps an input reverted to its static hidden that declares keepValue', async ({
    page,
  }) => {
    await fillHideShow(page, 'revert', true)
    await expect(note(page)).toHaveValue(NOTE)
  })

  test('keeps a list reverted to its static hidden that declares keepValue', async ({
    page,
  }) => {
    await fillHideShow(page, 'revert', true)
    await expect(item(page)).toHaveValue(ITEM)
  })

  // Everything above runs on a CONTROLLED form, and there the state action is
  // the only clear that shows: hiding a field unmounts it and empties the
  // form's own copy too, but that half is never reported, so the host still
  // has the value and hands it back. Which means a `keepValue` that only
  // reached the reported clear would pass every case above and still lose the
  // value on a form that holds its own -- the same half-working flag this file
  // was opened to catch, one layer down.
  //
  // `/` is that form: it renders `<Form>` with an `onValueChange` and no
  // `value`, so the copy the field unmounts with is the only one there is.

  test('drops what an input held when the form holds its own values', async ({
    page,
  }) => {
    await fillHideShow(page, 'explicit', false, '')
    await expect(note(page)).toHaveValue('')
  })

  test('drops what a list held when the form holds its own values', async ({
    page,
  }) => {
    await fillHideShow(page, 'explicit', false, '')
    await expect(item(page)).toHaveValue('')
  })

  test('keeps what an input held when the form holds its own values', async ({
    page,
  }) => {
    await fillHideShow(page, 'explicit', true, '')
    await expect(note(page)).toHaveValue(NOTE)
  })

  test('keeps what a list held when the form holds its own values', async ({
    page,
  }) => {
    await fillHideShow(page, 'explicit', true, '')
    await expect(item(page)).toHaveValue(ITEM)
  })

  // The rows go with what they held. Told of the values alone, the host was left
  // with rows that hold nothing, and they came back with the list.
  test('leaves no blank row of a list it hid, on screen or in the host', async ({
    page,
  }) => {
    const changes = captureValueChanges(page)
    await inject(page, definition('explicit', false))
    await page.goto('/reactive')

    await item(page).fill(ITEM)
    await page.getByRole('button', { name: 'Add item' }).click()
    const second = page.locator('input[name="items.1.value"]')
    await second.fill('another')
    await expect(second).toHaveValue('another')

    await choose(page, 'Hide')
    await expect(item(page)).toHaveCount(0)
    await expect
      .poll(() =>
        changes
          .filter(({ value }) => value === undefined)
          .map(({ name }) => name)
      )
      .toEqual(['items.0.value', 'items.1.value', 'items'])

    await choose(page, 'Show')
    await expect(item(page)).toHaveValue('')
    await expect(second).toHaveCount(0)
  })

  // Groups with parts, which "off" hides, and a field of their own after them.
  const groups = (groups: object[]) =>
    JSON.stringify({
      host: { nested: true },
      sections: [
        {
          fields: [
            text('mode', { event: hidesOn('off', 'groups') }),
            {
              label: 'Groups',
              name: 'groups',
              type: 'list',
              advanced: { length: { min: 0 } },
              fields: [
                text('title'),
                {
                  label: 'Parts',
                  name: 'parts',
                  type: 'list',
                  advanced: { length: { min: 0 } },
                  fields: [text('part')],
                },
              ],
            },
            text('last'),
          ],
        },
      ],
      value: { groups, mode: 'on' },
    })

  // A host that writes a name into the rows it leads to would build again the
  // ones it was told are gone, told of what they held after that.
  test('reports the lists it hid from the inside out, after what they held', async ({
    page,
  }) => {
    const changes = captureValueChanges(page)
    await inject(
      page,
      groups([
        { parts: [{ part: 'a' }], title: 'One' },
        { parts: [], title: 'Two' },
      ])
    )
    await page.goto('/reactive')
    await expect(
      page.locator('input[name="groups.0.parts.0.part"]')
    ).toHaveValue('a')
    await page.locator('input[name="mode"]').fill('off')
    await expect(page.locator('input[name="groups.0.title"]')).toHaveCount(0)

    // The second group has no parts, so there is no list of them to lose.
    await expect
      .poll(() => changes.map(({ name }) => name))
      .toEqual([
        'mode',
        'groups.0.title',
        'groups.0.parts.0.part',
        'groups.1.title',
        'groups.0.parts',
        'groups',
      ])
  })

  // The host puts back a record of its own, which has no groups. Told they are
  // gone, it would take that for a change made in the form.
  test('says nothing of rows the host has taken away itself', async ({
    page,
  }) => {
    const changes = captureValueChanges(page)
    await inject(page, groups([{ parts: [{ part: 'a' }], title: 'One' }]))
    await page.goto('/reactive')
    await expect(page.locator('input[name="groups.0.title"]')).toHaveValue(
      'One'
    )

    await page.evaluate(
      (written) =>
        (
          window as Window & {
            __lunaWrite?: (values: Record<string, unknown>) => void
          }
        ).__lunaWrite?.(written),
      { groups: [], mode: 'off' }
    )
    await expect(page.locator('input[name="mode"]')).toHaveValue('off')
    await expect(page.locator('input[name="groups.0.title"]')).toHaveCount(0)
    await expect(page.getByText('Groups')).toHaveCount(0)

    await page.locator('input[name="last"]').fill('x')
    await expect
      .poll(() => changes.map(({ name, value }) => [name, value]))
      .toEqual([['last', 'x']])
  })

  // Nobody changed anything: the host hands the form a record, and a rule finds
  // on opening that part of it does not apply. In a row it used to answer with a
  // clear, which a host that saves what it is told took for an edit.
  test('says nothing of what a rule hides as the form opens', async ({
    page,
  }) => {
    const changes = captureValueChanges(page)
    await inject(
      page,
      JSON.stringify({
        host: { nested: true },
        sections: [
          {
            fields: [
              text('mode', { event: hidesOn('off', 'extra') }),
              text('extra'),
              {
                label: 'Pets',
                name: 'pets',
                type: 'list',
                fields: [
                  text('mode', { event: hidesOn('off', 'pets/note') }),
                  text('note'),
                ],
              },
              text('last'),
            ],
          },
        ],
        value: {
          extra: 'E',
          mode: 'off',
          pets: [{ mode: 'off', note: 'N' }],
        },
      })
    )
    await page.goto('/reactive')
    await expect(page.locator('input[name="pets.0.mode"]')).toHaveValue('off')
    await expect(page.locator('input[name="extra"]')).toHaveCount(0)
    await expect(page.locator('input[name="pets.0.note"]')).toHaveCount(0)

    // The first thing the host hears of is the first thing a person does.
    await page.locator('input[name="last"]').fill('x')
    await expect
      .poll(() => changes.map(({ name, value }) => [name, value]))
      .toEqual([['last', 'x']])
  })

  // The two orders in which the rules of a form can run: those of the fields
  // that decide on others, before or after those of the fields they decide on.
  for (const isFirst of [true, false]) {
    const order = isFirst ? 'before' : 'after'
    const arrange = (rules: object[], fields: object[]) =>
      isFirst ? [...rules, ...fields] : [...fields, ...rules]

    // The one it hides would show another. Which of the two runs first is the
    // place each has in the form, and says nothing of what it should show.
    test(`shows nothing for a field hidden as the form opens, ${order} its own rules`, async ({
      page,
    }) => {
      const changes = captureValueChanges(page)
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: arrange(
                [text('mode', { event: hidesOn('off', ['size', 'color']) })],
                [
                  text('size', { event: showsOn('XL', 'price') }),
                  text('price', { hidden: true }),
                  text('color', {
                    defaultValue: 'red',
                    event: showsOn('red', 'tone'),
                  }),
                  text('tone', { hidden: true }),
                ]
              ),
            },
          ],
          value: { mode: 'off', price: '10', size: 'XL', tone: 'dark' },
        })
      )
      await page.goto('/reactive')
      const mode = page.locator('input[name="mode"]')
      await expect(mode).toHaveValue('off')
      for (const name of ['size', 'price', 'color', 'tone']) {
        await expect(page.locator(`input[name="${name}"]`)).toHaveCount(0)
      }

      // The host was told of none of it, so it all comes back from there.
      await mode.fill('on')
      await expect(page.locator('input[name="size"]')).toHaveValue('XL')
      await expect(page.locator('input[name="price"]')).toHaveValue('10')
      await expect(page.locator('input[name="color"]')).toHaveValue('red')
      await expect(page.locator('input[name="tone"]')).toHaveValue('dark')
      await expect
        .poll(() => changes.map(({ name, value }) => [name, value]))
        .toEqual([['mode', 'on']])
    })

    // It goes on hiding what it hid, and that is still the form opening: the
    // host hears of a value a rule wrote and of nothing any of them took.
    test(`says nothing of what is hidden by a field a rule hides and another shows, ${order} its own rules`, async ({
      page,
    }) => {
      const changes = captureValueChanges(page)
      const fields = ['size', 'color', 'brand']
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                ...arrange(
                  [
                    text('writes', {
                      event: {
                        change: [{ action: 'value', value: { brand: 'Acme' } }],
                      },
                    }),
                    text('hides', { event: hidesOn('x', fields) }),
                    text('shows', { event: showsOn('x', fields) }),
                  ],
                  [
                    text('price'),
                    text('size', { event: hidesOn('XL', 'price') }),
                    text('tone'),
                    text('color', {
                      defaultValue: 'red',
                      event: hidesOn('red', 'tone'),
                    }),
                    text('origin'),
                    text('brand', { event: hidesOn('Acme', 'origin') }),
                  ]
                ),
                text('last'),
              ],
            },
          ],
          value: {
            brand: 'Other',
            hides: 'x',
            origin: 'Peru',
            price: '10',
            shows: 'x',
            size: 'XL',
            tone: 'dark',
            writes: 'x',
          },
        })
      )
      await page.goto('/reactive')
      await expect(page.locator('input[name="size"]')).toHaveValue('XL')
      await expect(page.locator('input[name="color"]')).toHaveValue('red')
      await expect(page.locator('input[name="brand"]')).toHaveValue('Acme')
      for (const name of ['price', 'tone', 'origin']) {
        await expect(page.locator(`input[name="${name}"]`)).toHaveCount(0)
      }

      await page.locator('input[name="last"]').fill('x')
      await expect
        .poll(() => changes.map(({ name, value }) => [name, value]))
        .toEqual([
          ['brand', 'Acme'],
          ['last', 'x'],
        ])
    })

    // The rows never left the screen either: the ones closed, and what a field
    // nobody has seen holds in them.
    test(`keeps the rows of a list a rule hides and another shows, ${order} it`, async ({
      page,
    }) => {
      const changes = captureValueChanges(page)
      const pets = [
        { code: 'A1', kind: 'dog' },
        { code: 'B2', kind: 'cat' },
      ]
      await inject(
        page,
        JSON.stringify({
          host: { nested: true },
          sections: [
            {
              fields: arrange(
                [
                  text('hides', { event: hidesOn('x', 'pets') }),
                  text('shows', { event: showsOn('x', 'pets') }),
                ],
                [
                  {
                    label: 'Pets',
                    name: 'pets',
                    type: 'list',
                    advanced: { collapsed: true, preview: { label: 'code' } },
                    fields: [text('kind'), text('code', { hidden: true })],
                  },
                ]
              ),
            },
          ],
          value: { hides: 'x', pets, shows: 'x' },
        })
      )
      await page.goto('/reactive')
      await expect(page.locator('input[name="pets.1.kind"]')).toHaveValue('cat')

      await page.getByRole('button', { name: 'Add item' }).click()

      await expect
        .poll(() => changes.map(({ name, value }) => [name, value]))
        .toEqual([['pets', [...pets, {}]]])
      await expect(page.locator('input[name="pets.0.kind"]')).toHaveValue('dog')
      await expect(
        page.getByRole('button', { name: 'Expand A1 (Pets 1)' })
      ).toBeVisible()
      await expect(
        page.getByRole('button', { name: 'Expand B2 (Pets 2)' })
      ).toBeVisible()
    })
  }

  // Audit BUG-DV22: the rule that hides it clears it and tells the host, before
  // the other one has run. Drop .fail once fixed.
  test.fail(
    'keeps what one rule hides and another shows when the host writes both',
    async ({ page }) => {
      const changes = captureValueChanges(page)
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                text('hides', { event: hidesOn('x', 'size') }),
                text('shows', { event: showsOn('x', 'size') }),
                text('size'),
                text('last'),
              ],
            },
          ],
          value: { size: 'XL' },
        })
      )
      await page.goto('/reactive')
      await expect(page.locator('input[name="size"]')).toHaveValue('XL')
      await page.waitForFunction(() => '__lunaWrite' in window)
      await page.evaluate(() =>
        (
          window as Window & {
            __lunaWrite?: (values: Record<string, unknown>) => void
          }
        ).__lunaWrite?.({ hides: 'x', shows: 'x' })
      )
      await expect(page.locator('input[name="shows"]')).toHaveValue('x')

      await page.locator('input[name="last"]').fill('x')
      await expect.poll(() => changes.at(-1)?.name).toBe('last')
      expect(changes.map(({ name }) => name)).toEqual(['last'])
    }
  )

  // Nothing hid it, so nothing cleared it: it has yet to be on screen. The form
  // has to hold its value all the same, or the first row added would tell the
  // host it is gone.
  for (const route of ['/', '/reactive']) {
    test(`keeps in its row what a field hidden from the start holds, in ${route}`, async ({
      page,
    }) => {
      const changes = captureValueChanges(page)
      const pets = [{ code: 'A1', kind: 'dog' }, { kind: 'cat' }]
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                {
                  label: 'Pets',
                  name: 'pets',
                  type: 'list',
                  advanced: { action: 'Add pet', preview: { label: 'code' } },
                  fields: [text('kind'), text('code', { hidden: true })],
                },
              ],
            },
          ],
          value: { pets },
        })
      )
      await page.goto(route)
      await expect(page.locator('input[name="pets.1.kind"]')).toHaveValue('cat')
      await expect(page.locator('input[name="pets.0.code"]')).toHaveCount(0)

      await page.getByRole('button', { name: 'Add pet' }).click()

      await expect(page.locator('input[name="pets.2.kind"]')).toHaveCount(1)
      await expect
        .poll(() => lastEventFor(changes, 'pets')?.value)
        .toEqual([...pets, {}])
      await expect(
        page.getByRole('button', { name: 'Collapse A1 (Pets 1)' })
      ).toBeVisible()
    })
  }
})
