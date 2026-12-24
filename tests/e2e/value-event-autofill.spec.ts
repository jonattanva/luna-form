import { expect, test, type Locator, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { captureValueChanges, lastEventFor } from './support/value-changes'

// Types into a field without focusing it, so the caret stays wherever the test
// put it.
//
// `fill` would take focus back, and the two tests that use this are about a
// copy decided while the caret is in the *target*. Ordering it the other way
// -- fill the source, then race to click the target inside the 300ms debounce
// -- is what a loaded machine loses, and losing it reports the exact bug the
// test exists to catch. Putting the caret there first leaves no window to beat.
async function typeWithoutFocusing(page: Page, name: string, text: string) {
  await page.evaluate(
    ({ name, text }) => {
      const setValue = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set

      const input = document.querySelector<HTMLInputElement>(
        `input[name="${name}"]`
      )

      if (!setValue || !input) {
        throw new Error(`The form did not render ${name}`)
      }

      // Through the prototype setter so React notices the change; assigning
      // `input.value` goes through its own and it does not.
      setValue.call(input, text)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    },
    { name, text }
  )
}

// Types into a field and, in the same task, presses `button`: the field leaves
// the screen long before the 300ms a typed field waits for the typing to stop.
async function typeThenPress(name: string, text: string, button: Locator) {
  const pressed = await button.elementHandle()
  await button.page().evaluate(
    ({ name, pressed, text }) => {
      const setValue = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set
      const input = document.querySelector<HTMLInputElement>(
        `input[name="${name}"]`
      )

      if (!setValue || !input || !(pressed instanceof HTMLButtonElement)) {
        throw new Error(`The form did not render ${name} or the button`)
      }

      setValue.call(input, text)
      input.dispatchEvent(new Event('input', { bubbles: true }))
      pressed.click()
    },
    { name, pressed, text }
  )
}

// The schema the report is about: typing in `label` auto-fills `name`, which
// carries a transform pipeline, and `onlyIfTargetEmpty` is the flag the buggy
// path used to misread.
//
// `echo` adds a second target the source writes to unconditionally, so a test
// can tell that the debounced batch has run without asking about `name` -- the
// field under test, and whose value at that exact instant is the whole subject
// of the last three.
//
// `rows` crowds the list. Every row reads the whole value record to keep its
// preview live (`useLiveItemValue`), so one auto-filled field re-renders all of
// them: that is what a consumer looks like from the library's side -- in the app
// it is an editor panel re-rendering on `onValueChange` -- and it is what makes
// a copy in flight observable at all. On a one-row form the decision and the
// paint are too close together for anything to slip between them.
//
// `value` gives the form a value of its own, which only the tests on
// `/reactive` want. That harness feeds every `onValueChange` back in as `value`,
// and a changed `value` prop makes the field re-run its change events on the
// spot, so there the copy lands about 17ms after the source is typed -- long
// before anyone could reach the target. On `/` the only thing that delivers it
// is the 300ms debounce in `input-textable`, which is wide enough to click into
// a field.
function autoFillList({
  echo = false,
  rows = 1,
  value,
}: {
  echo?: boolean
  rows?: number
  value?: { field: Array<Record<string, string>> }
} = {}) {
  const copyToName = {
    action: 'value',
    onlyIfTargetEmpty: true,
    value: { 'field/name': '{value}' },
  }
  const copyToEcho = { action: 'value', value: { 'field/echo': '{value}' } }

  return JSON.stringify({
    sections: [
      {
        title: 'Field',
        fields: [
          {
            label: 'Field',
            name: 'field',
            type: 'list',
            advanced: {
              action: 'Add another field',
              length: { min: rows },
              preview: { label: 'label', tags: ['name'] },
            },
            fields: [
              {
                label: 'Name that users will see',
                name: 'label',
                type: 'input/text',
                event: {
                  change: echo ? [copyToName, copyToEcho] : [copyToName],
                },
              },
              {
                label: 'Technical key',
                name: 'name',
                type: 'input/text',
                advanced: {
                  transform: ['remove-space', 'lowercase', 'remove-accent'],
                },
              },
              ...(echo
                ? [{ label: 'Echo', name: 'echo', type: 'input/text' }]
                : []),
            ],
          },
        ],
      },
    ],
    ...(value ? { value } : {}),
  })
}

const AUTOFILL_LIST = autoFillList({ value: { field: [{}] } })
const AUTOFILL_LIST_WITH_ECHO = autoFillList({ echo: true })

test.describe(
  'Value-event auto-fill (label -> name with transforms)',
  { tag: ['@e2e'] },
  () => {
    test('Bug A: target keeps mirroring source while user has not edited it', async ({
      page,
    }) => {
      await inject(page, AUTOFILL_LIST)
      captureValueChanges(page)
      await page.goto('/reactive')

      const labelInput = page.locator('input[name="field.0.label"]')
      const nameInput = page.locator('input[name="field.0.name"]')

      // Type "Name" character-by-character — pre-fix this would freeze the
      // target at "n" because `onlyIfTargetEmpty && !isEmpty("n")` short-
      // circuits subsequent keystrokes.
      await labelInput.click()
      for (const ch of ['N', 'Na', 'Nam', 'Name']) {
        await labelInput.fill(ch)
      }

      await expect(nameInput).toHaveValue('name')
    })

    test('Bug B: consumer receives an onValueChange for the auto-filled target', async ({
      page,
    }) => {
      await inject(page, AUTOFILL_LIST)
      const events = captureValueChanges(page)
      await page.goto('/reactive')

      await page.locator('input[name="field.0.label"]').fill('Name')

      await expect
        .poll(() => lastEventFor(events, 'field.0.name'))
        .toMatchObject({ name: 'field.0.name', value: 'name' })

      // The source event must also have fired.
      await expect
        .poll(() => lastEventFor(events, 'field.0.label'))
        .toMatchObject({ name: 'field.0.label', value: 'Name' })
    })

    test('stop on user edit: manual edits to the target lock it from further auto-fills', async ({
      page,
    }) => {
      await inject(page, AUTOFILL_LIST)
      captureValueChanges(page)
      await page.goto('/reactive')

      const labelInput = page.locator('input[name="field.0.label"]')
      const nameInput = page.locator('input[name="field.0.name"]')

      await labelInput.fill('Name')
      await expect(nameInput).toHaveValue('name')

      // User overrides the auto-filled value manually.
      await nameInput.fill('custom_key')
      await expect(nameInput).toHaveValue('custom_key')

      // Subsequent edits to the source must not clobber the user's value.
      await labelInput.fill('Nombre')
      await expect(nameInput).toHaveValue('custom_key')
    })

    test('persistence: auto-filled value survives a re-render with the parent value', async ({
      page,
    }) => {
      await inject(page, AUTOFILL_LIST)
      captureValueChanges(page)
      await page.goto('/reactive')

      await page.locator('input[name="field.0.label"]').fill('Name')

      // The reactive harness echoes onValueChange back into the value prop on
      // every emit. An add-another-field click forces the form to re-render
      // and re-hydrate from the parent's value — if Bug B were still present,
      // `name` would not be in `value` and the input would clear.
      await page
        .getByRole('button', { name: /Add another field/ })
        .first()
        .click()

      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'name'
      )
    })

    // The tests above all wait for the auto-fill to land before touching the
    // target, which is what hid the next two: the copy is debounced by 300ms,
    // so anyone who reaches the still-empty target inside that window has it
    // delivered under their caret. Writing a controlled input's value while it
    // is focused collapses the selection to the end of the new text, and
    // everything typed afterwards lands behind it -- the report was
    // `customeremailcustomer_email`.
    //
    // The caret goes in first and the source is typed into without taking it
    // back, so nothing has to happen within the 300ms: the copy is decided
    // with the target provably focused however long the machine takes. It used
    // to fill the source and then race to click, which a loaded runner loses
    // -- and losing it reports `customeremailcustomer_email`, the very string
    // this test exists to catch, for the one reason that has nothing to do
    // with the bug.
    //
    // The copy is awaited through `echo`, written by the same batch, so by the
    // first keystroke the batch has provably run. Before the fix this failed
    // 18 times out of 18, on all three browsers, with exactly that value.
    test('a target the user is already in keeps what the user typed', async ({
      page,
    }) => {
      await inject(page, AUTOFILL_LIST_WITH_ECHO)
      await page.goto('/')

      const nameInput = page.locator('input[name="field.0.name"]')
      const echoInput = page.locator('input[name="field.0.echo"]')

      await nameInput.click()
      await typeWithoutFocusing(page, 'field.0.label', 'Customer Email')

      // `echo` is written by the same batch, so this is the copy landing.
      await expect(echoInput).toHaveValue('Customer Email')

      await nameInput.pressSequentially('customer_email')

      await expect(nameInput).toHaveValue('customer_email')
    })

    // The cheap way to satisfy the test above is to throw the copy away
    // whenever the target has focus, which would strand anyone who clicks into
    // the key to look at it and leaves without typing: they would keep the
    // empty required field the auto-fill exists to spare them. It is postponed,
    // not dropped.
    test('a target the user leaves untouched still receives the auto-fill', async ({
      page,
    }) => {
      await inject(page, AUTOFILL_LIST_WITH_ECHO)
      await page.goto('/')

      const nameInput = page.locator('input[name="field.0.name"]')
      const echoInput = page.locator('input[name="field.0.echo"]')

      // Same ordering as above, and for the same reason.
      await nameInput.click()
      await typeWithoutFocusing(page, 'field.0.label', 'Customer Email')
      await expect(echoInput).toHaveValue('Customer Email')

      // Away without typing a thing.
      await echoInput.click()

      await expect(nameInput).toHaveValue('customeremail')
    })

    // The two above ask about a copy decided while the caret is already in the
    // target. What was left over is the copy decided a moment *before* that,
    // with the caret still in the source: the focus test says the target is
    // free, which it is, and by the time the write is painted it no longer is.
    // Deciding and painting have to be one instant for that answer to still
    // hold when it is acted on, which is what `applyAutoFill` flushes for.
    //
    // The timeline runs inside the page: every step of it fits in less time
    // than one round trip to the driver. It is what `fill` does, spelled out --
    // type into the source, then focus the target and select what is there to
    // replace -- and the two halves have to share a task, because a `select()`
    // arriving after the paint repairs the very thing under test.
    //
    // Four rows rather than one because the window is only open while React is
    // still working: each row is an independent sample, and one of them being
    // swallowed by a busy machine does not take the test with it. Every sample
    // reproduced the report before the fix, on all three browsers.
    test('a copy still in flight does not land under a caret that arrived first', async ({
      page,
    }) => {
      await inject(page, autoFillList({ echo: true, rows: 400 }))
      await page.goto('/')

      await expect(page.locator('input[name="field.0.name"]')).toHaveValue('')

      for (const row of [0, 1, 2, 3]) {
        const key = page.locator(`input[name="field.${row}.name"]`)

        const valueWhenCaretArrived = await page.evaluate(async (row) => {
          const setValue = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            'value'
          )?.set
          const label = document.querySelector<HTMLInputElement>(
            `input[name="field.${row}.label"]`
          )
          const name = document.querySelector<HTMLInputElement>(
            `input[name="field.${row}.name"]`
          )

          if (!setValue || !label || !name) {
            throw new Error(`The form did not render row ${row}`)
          }

          // Typed into without being focused: the caret has to be elsewhere
          // when the copy is decided, or this is the previous test.
          setValue.call(label, 'Customer Email')
          label.dispatchEvent(new Event('input', { bubbles: true }))

          // Past the 300ms debounce in `input-textable`, so the copy has been
          // decided by now -- and, before the fix, not yet painted.
          await new Promise((resolve) => setTimeout(resolve, 305))

          const seen = name.value
          name.focus()
          name.select()

          // Wait for the copy to actually be in the field before typing. It is
          // what keeps the assertion about *where* the copy landed, and never
          // about it having quietly not happened.
          await new Promise<void>((resolve, reject) => {
            if (name.value !== '') {
              resolve()
              return
            }

            const deadline = performance.now() + 5000
            const id = setInterval(() => {
              if (name.value !== '') {
                clearInterval(id)
                resolve()
              } else if (performance.now() > deadline) {
                clearInterval(id)
                reject(new Error('the copy never arrived'))
              }
            }, 2)
          })

          return seen
        }, row)

        // The copy was decided before the caret moved, so it has to have been
        // painted before the caret moved too. Anything else means it is still
        // in flight, and it lands on top of whatever is typed next.
        expect(valueWhenCaretArrived).toBe('customeremail')

        await page.keyboard.insertText('customer_email')

        await expect(key).toHaveValue('customer_email')
      }
    })

    // A key stored the way the other app sends it, which the transform would
    // rewrite. It is not empty, so the copy leaves it alone, when the form
    // opens and when the label is edited.
    //
    // `echo` is written by the same batch, after the copy to `name`, so its
    // report says the batch has run, and any report of `name` would have come
    // first.
    test('a stored key the transform would rewrite outlives an edit to its label', async ({
      page,
    }) => {
      await inject(
        page,
        autoFillList({
          echo: true,
          value: {
            field: [{ label: 'Customer email', name: 'customerEmail' }],
          },
        })
      )
      const events = captureValueChanges(page)
      await page.goto('/reactive')

      const nameInput = page.locator('input[name="field.0.name"]')

      await expect
        .poll(() => lastEventFor(events, 'field.0.echo')?.value)
        .toBe('Customer email')
      await expect(nameInput).toHaveValue('customerEmail')

      await page.locator('input[name="field.0.label"]').fill('Customer e-mail')
      await expect
        .poll(() => lastEventFor(events, 'field.0.echo')?.value)
        .toBe('Customer e-mail')
      await expect(nameInput).toHaveValue('customerEmail')
      expect(events.filter((event) => event.name === 'field.0.name')).toEqual(
        []
      )
    })

    // A key the host holds empty was emptied by someone, and the form opening
    // on it puts nothing back. One the host never held is filled as before.
    test('a key stored empty stays empty when the form opens', async ({
      page,
    }) => {
      await inject(
        page,
        autoFillList({
          echo: true,
          value: { field: [{ label: 'Customer email', name: '' }] },
        })
      )
      const events = captureValueChanges(page)
      await page.goto('/reactive')

      await expect
        .poll(() => lastEventFor(events, 'field.0.echo')?.value)
        .toBe('Customer email')
      await expect(page.locator('input[name="field.0.name"]')).toHaveValue('')
      expect(events.filter((event) => event.name === 'field.0.name')).toEqual(
        []
      )
    })

    test('a key never stored is filled when the form opens', async ({
      page,
    }) => {
      await inject(
        page,
        autoFillList({
          echo: true,
          value: { field: [{ label: 'Customer email' }] },
        })
      )
      await page.goto('/reactive')

      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'customeremail'
      )
    })

    // A host that hands its value through `withDeclaredFields` names every
    // field, and names one it never stored as `undefined`: that says nothing
    // about the key, so the form opening fills it as it does for a host that
    // leaves the key out.
    test('a key never stored is filled when the form opens, with every field named', async ({
      page,
    }) => {
      const form = JSON.parse(
        autoFillList({ value: { field: [{ label: 'Customer email' }] } })
      )
      await inject(page, JSON.stringify({ ...form, host: { declared: true } }))
      await page.goto('/reactive')

      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'customeremail'
      )
    })

    // Until the host answers a removal, its record has the row removed where
    // the next one is now: the key it stored empty there is not this row's.
    test('a key never stored is filled when its label arrives after a removal', async ({
      page,
    }) => {
      const removed = { label: 'Order id', name: '' }
      const form = JSON.parse(autoFillList({ value: { field: [removed, {}] } }))
      const host = { holdEcho: true, nested: true }
      await inject(page, JSON.stringify({ ...form, host }))
      await page.goto('/reactive')
      await page.getByRole('button', { name: 'Remove Order id' }).click()
      await expect(page.locator('input[name$=".name"]')).toHaveCount(1)

      await page.evaluate(
        (field) => {
          const host = window as Window & {
            __lunaWrite?: (values: Record<string, unknown>) => void
          }
          host.__lunaWrite?.({ field })
        },
        [removed, { label: 'Customer email' }]
      )
      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'customeremail'
      )
    })

    // What a host stores for a key someone emptied is what tells it apart from
    // one never stored: the report says the key holds an empty value, not that
    // it is gone.
    test('a key emptied by hand is reported empty, not absent', async ({
      page,
    }) => {
      const form = JSON.parse(
        autoFillList({
          value: {
            field: [{ label: 'Customer email', name: 'customeremail' }],
          },
        })
      )
      await inject(page, JSON.stringify({ ...form, host: { declared: true } }))
      const events = captureValueChanges(page)
      await page.goto('/reactive')
      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'customeremail'
      )

      await page.locator('input[name="field.0.name"]').fill('')

      await expect
        .poll(() => lastEventFor(events, 'field.0.name'))
        .toMatchObject({ value: '' })
    })

    // The form taken off the screen while the copy waits for the typing to
    // stop, as a host that draws it anew for the item it opens does: the label
    // is the host's already, so the copy it owes is made as the form goes.
    test('a copy the typing was waiting for is made when the form goes', async ({
      page,
    }) => {
      const form = JSON.parse(AUTOFILL_LIST)
      await inject(
        page,
        JSON.stringify({
          ...form,
          host: {
            items: { a: { field: [{}] }, b: { field: [{}] } },
            remount: true,
          },
        })
      )
      const events = captureValueChanges(page)
      await page.goto('/reactive')
      await page.getByRole('button', { name: 'Open a', exact: true }).click()
      await page.locator('input[name="field.0.label"]').fill('Customer email')
      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'customeremail'
      )

      await typeThenPress(
        'field.0.label',
        'Customer phone',
        page.getByRole('button', { name: 'Open b', exact: true })
      )

      await expect
        .poll(() => lastEventFor(events, 'field.0.name')?.value)
        .toBe('customerphone')
    })

    // The same with the target drawn before the field that writes it, so it
    // leaves the screen first: the copy is still made, and still reaches the
    // host.
    test('a copy the typing was waiting for reaches a target drawn before it', async ({
      page,
    }) => {
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                { label: 'Key', name: 'key', type: 'input/text' },
                {
                  label: 'Label',
                  name: 'label',
                  type: 'input/text',
                  event: {
                    change: [{ action: 'value', value: { key: '{value}' } }],
                  },
                },
              ],
            },
          ],
          host: { items: { a: {}, b: {} }, remount: true },
        })
      )
      const events = captureValueChanges(page)
      await page.goto('/reactive')
      await page.getByRole('button', { name: 'Open a', exact: true }).click()

      await typeThenPress(
        'label',
        'Customer phone',
        page.getByRole('button', { name: 'Open b', exact: true })
      )

      await expect
        .poll(() => lastEventFor(events, 'key')?.value)
        .toBe('Customer phone')
    })

    // A field hidden while the copy waits: the hide took its value, so there
    // is nothing left to copy. The host hides it, in the same task the text
    // is typed; the key typed into after says every report has arrived.
    test('a copy the typing was waiting for goes with the field hidden', async ({
      page,
    }) => {
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                {
                  label: 'Mode',
                  name: 'mode',
                  type: 'input/text',
                  event: {
                    change: [
                      {
                        action: 'state',
                        target: 'label',
                        state: { hidden: true },
                        when: 'off',
                      },
                    ],
                  },
                },
                {
                  label: 'Label',
                  name: 'label',
                  type: 'input/text',
                  event: {
                    change: [{ action: 'value', value: { key: '{value}' } }],
                  },
                },
                { label: 'Key', name: 'key', type: 'input/text' },
              ],
            },
          ],
        })
      )
      const events = captureValueChanges(page)
      await page.goto('/reactive')
      await page.locator('input[name="mode"]').fill('on')
      await page.waitForFunction(() => '__lunaWrite' in window)

      await page.evaluate(() => {
        const setValue = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        )?.set
        const input = document.querySelector<HTMLInputElement>(
          'input[name="label"]'
        )
        const write = (
          window as Window & {
            __lunaWrite?: (values: Record<string, unknown>) => void
          }
        ).__lunaWrite
        if (!setValue || !input || !write) {
          throw new Error('The form did not render label')
        }
        setValue.call(input, 'Hidden text')
        input.dispatchEvent(new Event('input', { bubbles: true }))
        write({ mode: 'off' })
      })
      await expect(page.locator('input[name="label"]')).toBeHidden()
      await page.locator('input[name="key"]').fill('typed')
      await expect.poll(() => lastEventFor(events, 'key')?.value).toBe('typed')

      expect(
        events.filter(
          (event) => event.name === 'key' && event.value === 'Hidden text'
        )
      ).toEqual([])
    })

    // A row removed while the copy waits: its label went with it, so there is
    // nothing left to copy. The first row's copy, made after, says every
    // report the removal could have made has arrived.
    test('a copy the typing was waiting for goes with the row removed', async ({
      page,
    }) => {
      await inject(page, autoFillList({ value: { field: [{}, {}] } }))
      const events = captureValueChanges(page)
      await page.goto('/reactive')
      await page.locator('input[name="field.1.label"]').fill('First')
      await expect(page.locator('input[name="field.1.name"]')).toHaveValue(
        'first'
      )

      await typeThenPress(
        'field.1.label',
        'Second',
        page.getByRole('button', {
          name: 'Remove First (Field item 2)',
          exact: true,
        })
      )
      await expect(page.locator('input[name="field.1.label"]')).toHaveCount(0)
      await page.locator('input[name="field.0.label"]').fill('Third')
      await expect
        .poll(() => lastEventFor(events, 'field.0.name')?.value)
        .toBe('third')

      expect(events.filter((event) => event.value === 'second')).toEqual([])
    })

    test('a key stored empty is filled again when its label is edited', async ({
      page,
    }) => {
      await inject(
        page,
        autoFillList({
          echo: true,
          value: { field: [{ label: 'Customer email', name: '' }] },
        })
      )
      const events = captureValueChanges(page)
      await page.goto('/reactive')
      await expect
        .poll(() => lastEventFor(events, 'field.0.echo')?.value)
        .toBe('Customer email')

      await page.locator('input[name="field.0.label"]').fill('Customer phone')

      await expect(page.locator('input[name="field.0.name"]')).toHaveValue(
        'customerphone'
      )
    })
  }
)
