import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { captureValueChanges } from './support/value-changes'

test.describe('Initial value events', { tag: ['@e2e'] }, () => {
  const getSelect = (page: Page, label: string) => {
    return page
      .locator('[data-slot="field"]')
      .filter({ hasText: label })
      .getByRole('combobox')
      .first()
  }

  test('should trigger state event from select initial value and show hidden field', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "document_type": "passport"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Document Type",
                "name": "document_type",
                "type": "select",
                "source": [
                  { "label": "Passport", "value": "passport" },
                  { "label": "DNI", "value": "dni" }
                ],
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "passport_number",
                      "state": { "hidden": false },
                      "when": "passport"
                    }
                  ]
                }
              },
              {
                "label": "Passport Number",
                "name": "passport_number",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="passport_number"]')).toBeVisible()
  })

  test('should keep hidden field when initial select value does not match condition', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "document_type": "dni"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Document Type",
                "name": "document_type",
                "type": "select",
                "source": [
                  { "label": "Passport", "value": "passport" },
                  { "label": "DNI", "value": "dni" }
                ],
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "passport_number",
                      "state": { "hidden": false },
                      "when": "passport"
                    }
                  ]
                }
              },
              {
                "label": "Passport Number",
                "name": "passport_number",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="passport_number"]')).toBeHidden()
  })

  test('should trigger state event from checkbox initial value and show hidden field', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "required": true
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Mandatory field",
                "name": "required",
                "type": "checkbox/switch",
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "validation_message",
                      "state": { "hidden": false },
                      "when": true
                    }
                  ]
                }
              },
              {
                "label": "Required error",
                "name": "validation_message",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="validation_message"]')).toBeVisible()
  })

  test('should trigger state event with multiple targets from initial select value', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "type": "input/text"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Type",
                "name": "type",
                "type": "select",
                "source": [
                  { "label": "Text", "value": "input/text" },
                  { "label": "Number", "value": "input/number" }
                ],
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": ["min_length", "max_length"],
                      "state": { "hidden": false },
                      "when": ["input/text", "input/number"]
                    }
                  ]
                }
              },
              {
                "label": "Min length",
                "name": "min_length",
                "type": "input/text",
                "hidden": true
              },
              {
                "label": "Max length",
                "name": "max_length",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="min_length"]')).toBeVisible()
    await expect(page.locator('input[name="max_length"]')).toBeVisible()
  })

  test('should revert state when user changes select after initial value events', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "document_type": "passport"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Document Type",
                "name": "document_type",
                "type": "select",
                "source": [
                  { "label": "Passport", "value": "passport" },
                  { "label": "DNI", "value": "dni" }
                ],
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "passport_number",
                      "state": { "hidden": false },
                      "when": "passport"
                    }
                  ]
                }
              },
              {
                "label": "Passport Number",
                "name": "passport_number",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const passportNumber = page.locator('input[name="passport_number"]')
    await expect(passportNumber).toBeVisible()

    const documentType = getSelect(page, 'Document Type')
    await documentType.click()
    await page.getByRole('option', { name: 'DNI' }).click()

    await page.mouse.click(10, 10)
    await expect(page.getByRole('listbox')).toBeHidden()

    await expect(passportNumber).toBeHidden()

    await documentType.click()
    await page.getByRole('option', { name: 'Passport' }).click()

    await page.mouse.click(10, 10)
    await expect(page.getByRole('listbox')).toBeHidden()

    await expect(passportNumber).toBeVisible()
  })

  // A built-in selector carries its own options and declares no `source`, so
  // nothing ever arrives to wait for: holding the run until options load left
  // a saved Yes reading Yes with what it reveals still hidden.
  test('reveals what a held Yes reveals on a select/active, with no source to wait for', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "accept_webhook": "true"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Accept webhook",
                "name": "accept_webhook",
                "type": "select/active",
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "webhook_url",
                      "state": { "hidden": false },
                      "when": "true"
                    }
                  ]
                }
              },
              {
                "label": "Webhook URL",
                "name": "webhook_url",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(getSelect(page, 'Accept webhook')).toHaveText('Yes')
    await expect(page.locator('input[name="webhook_url"]')).toBeVisible()
  })

  test('reveals what a held month reveals on a select/month', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "month": "12"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Month",
                "name": "month",
                "type": "select/month",
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "holiday_note",
                      "state": { "hidden": false },
                      "when": "12"
                    }
                  ]
                }
              },
              {
                "label": "Holiday note",
                "name": "holiday_note",
                "type": "input/text",
                "hidden": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.locator('input[name="holiday_note"]')).toBeVisible()
  })

  // What the rule writes comes from the option the held value stands for, and
  // there is none to read until the options arrive.
  test('waits for the options of a source to run what a held choice brings', async ({
    page,
  }) => {
    let serve = () => {}
    const isServed = new Promise<void>((resolve) => {
      serve = resolve
    })
    await page.route('**/api/held-cities*', async (route) => {
      await isServed
      await route.fulfill({
        json: [{ country: 'Colombia', label: 'Bogota', value: 'bogota' }],
      })
    })
    await inject(
      page,
      JSON.stringify({
        sections: [
          {
            fields: [
              {
                event: {
                  change: [
                    { action: 'value', value: { country: '{country}' } },
                  ],
                },
                label: 'City',
                name: 'city',
                source: { url: '/api/held-cities' },
                type: 'select',
              },
              { label: 'Country', name: 'country', type: 'input/text' },
            ],
          },
        ],
        value: { city: 'bogota' },
      })
    )

    const request = page.waitForRequest('**/api/held-cities*')
    await page.goto('')
    await request
    const country = page.locator('input[name="country"]')
    await expect(country).toBeVisible()
    serve()

    await expect(country).toHaveValue('Colombia')
  })
})

// The value a host passes can change after mount -- an undo, a record swapped
// underneath the form, a discard -- and the choice it puts back has to bring
// the fields that go with it, the same as at mount or on a click.
//
// Driven from /reactive, whose Reset puts back the values the form declared.
test.describe(
  'State events from a value the host changes',
  { tag: ['@e2e'] },
  () => {
    /**
     * One choice revealing one field per option, as an ending would.
     *
     * `addressDefault` gives the address a `defaultValue`: a value the form
     * shows without the host ever being told about it.
     */
    function endingForm(value: string, addressDefault?: string): string {
      return `{
        "value": ${value},
        "sections": [
          {
            "fields": [
              {
                "label": "Ending",
                "name": "ending",
                "type": "radio",
                "source": [
                  { "label": "Show a message", "value": "message" },
                  { "label": "Take them to another page", "value": "redirect" }
                ],
                "event": {
                  "change": [
                    {
                      "action": "state",
                      "target": "message",
                      "state": { "hidden": false },
                      "when": "message"
                    },
                    {
                      "action": "state",
                      "target": "address",
                      "state": { "hidden": false },
                      "when": "redirect"
                    }
                  ]
                }
              },
              {
                "advanced": { "data": { "testid": "message" } },
                "label": "Message",
                "name": "message",
                "type": "input/text",
                "hidden": true
              },
              {
                "advanced": { "data": { "testid": "address" } },
                "label": "Address",
                "name": "address",
                "type": "input/text",${
                  addressDefault === undefined
                    ? ''
                    : `
                "defaultValue": "${addressDefault}",`
                }
                "hidden": true
              }
            ]
          }
        ]
      }`
    }

    function captureValueChanges(page: Page): string[] {
      const names: string[] = []
      page.on('console', (msg) => {
        if (msg.text().startsWith('Form values changed:')) {
          names.push(msg.text())
        }
      })
      return names
    }

    test('shows the fields of the choice the host puts back', async ({
      page,
    }) => {
      await inject(
        page,
        endingForm(`{ "ending": "message", "message": "Thanks" }`)
      )
      await page.goto('/reactive')

      const message = page.getByTestId('message')
      const address = page.getByTestId('address')
      await expect(message).toHaveValue('Thanks')

      await page.getByLabel('Take them to another page').click()
      await expect(address).toBeVisible()
      await expect(message).toHaveCount(0)

      const changes = captureValueChanges(page)
      await page.getByRole('button', { name: 'Reset values' }).click()

      await expect(page.getByLabel('Show a message')).toBeChecked()
      await expect(message).toHaveValue('Thanks')
      await expect(address).toHaveCount(0)

      // Put back, not changed: the host already holds every value, and the
      // address held nothing to clear, so there is nothing to tell it.
      expect(changes).toEqual([])
    })

    // The address shows its default as soon as the redirect reveals it, and
    // the host is never told: the default is the form's, not a value anyone
    // wrote. Putting the message back hides it again, and announcing that
    // clear would tell the host it lost a value it never had -- a write into
    // a host that has just said what every field holds, which an undo stack
    // records as a new step.
    test('tells the host nothing about a default it never held', async ({
      page,
    }) => {
      await inject(
        page,
        endingForm(`{ "ending": "message", "message": "Thanks" }`, 'https://')
      )
      await page.goto('/reactive')

      const message = page.getByTestId('message')
      const address = page.getByTestId('address')
      await expect(message).toHaveValue('Thanks')

      const onClick = captureValueChanges(page)
      await page.getByLabel('Take them to another page').click()
      await expect(address).toHaveValue('https://')
      expect(onClick.some((change) => change.includes('address'))).toBe(false)

      const onReset = captureValueChanges(page)
      await page.getByRole('button', { name: 'Reset values' }).click()

      await expect(page.getByLabel('Show a message')).toBeChecked()
      await expect(message).toHaveValue('Thanks')
      await expect(address).toHaveCount(0)

      expect(onReset).toEqual([])
    })

    test('hides what a choice revealed when the host empties it', async ({
      page,
    }) => {
      await inject(page, endingForm(`{ "ending": "" }`))
      await page.goto('/reactive')

      const message = page.getByTestId('message')
      await expect(message).toHaveCount(0)

      await page.getByLabel('Show a message').click()
      await expect(message).toBeVisible()

      await page.getByRole('button', { name: 'Reset values' }).click()

      await expect(page.getByLabel('Show a message')).not.toBeChecked()
      await expect(message).toHaveCount(0)
    })
  }
)

// A `value` event writes what follows from another field. Nobody has changed
// that one as a form opens, so what the host saved for the target stands, and
// the rule fills in only what the host has nothing for.
//
// `last` is written after the rest and the host never holds it: once it shows,
// the rule has had its say on every other target.
test.describe('Value events as a form opens', { tag: ['@e2e'] }, () => {
  type Values = Record<string, unknown>

  // `writes` whatever its targets hold, and `fills` only the empty ones.
  const text = (name: string, writes?: Values, fills?: Values) => ({
    label: name,
    name,
    type: 'input/text',
    ...(writes && {
      event: {
        change: [
          { action: 'value', value: writes },
          ...(fills
            ? [{ action: 'value', onlyIfTargetEmpty: true, value: fills }]
            : []),
        ],
      },
    }),
  })

  const list = (name: string, fields: object[]) => ({
    fields,
    label: name,
    name,
    type: 'list',
  })

  // A choice runs its rules once its options are there. See `holdOptions`.
  const country = (writes: Values) => ({
    ...text('country', writes),
    source: { url: '/api/countries' },
    type: 'select',
  })

  // Keeps the options of `country` waiting until the function returned is
  // called.
  async function holdOptions(page: Page) {
    let load = () => {}
    const loaded = new Promise<void>((resolve) => {
      load = resolve
    })
    await page.route('**/api/countries', async (route) => {
      await loaded
      await route.fulfill({ json: [{ label: 'Colombia', value: 'co' }] })
    })
    return () => load()
  }

  async function open(
    page: Page,
    fields: object[],
    { host = {}, route = '/reactive', value = {} } = {}
  ) {
    const events = captureValueChanges(page)
    await inject(page, JSON.stringify({ host, sections: [{ fields }], value }))
    await page.goto(route)
    return () => [...new Set(events.map(({ name }) => name))].sort()
  }

  async function write(page: Page, values: Values) {
    await page.waitForFunction(() => '__lunaWrite' in window)
    await page.evaluate((values) => {
      const host = window as Window & { __lunaWrite?: (values: Values) => void }
      host.__lunaWrite?.(values)
    }, values)
  }

  async function fill(page: Page, values: Values) {
    await page.waitForFunction(() => '__lunaTools' in window)
    await page.evaluate(async (values) => {
      const { __lunaTools: tools } = window as Window & {
        __lunaTools?: { call: (name: string, values: Values) => Promise<void> }
      }
      await tools?.call('preview_fill', values)
    }, values)
  }

  const control = (page: Page, name: string) =>
    page.locator(`input[name="${name}"]`)

  const kinds = (page: Page) => page.locator('input[name$=".kind"]')

  const CONTROLLED = [
    { host: {}, route: '/reactive', title: 'a host that answers' },
    {
      host: { nested: true },
      route: '/reactive',
      title: 'a host that keeps the rows whole',
    },
    {
      host: { declared: true },
      route: '/reactive',
      title: 'a host that names every field',
    },
    {
      host: { holdEcho: true },
      route: '/reactive',
      title: 'a host that has yet to answer',
    },
  ]

  for (const { host, route, title } of [
    { host: {}, route: '/', title: 'a host that never answers' },
    ...CONTROLLED,
  ]) {
    test(`leave what the host saved until somebody changes the field, with ${title}`, async ({
      page,
    }) => {
      const reported = await open(
        page,
        [
          text('title', {
            slug: '{value}!',
            code: '{value}!',
            link: '{value}!',
            zone: '{value}!',
          }),
          text('slug'),
          text('code'),
          { ...text('zone'), defaultValue: 'south' },
          // Filled in by the opening, it sets off its own rule in turn.
          text('link', { address: '{value}?', last: '{value}' }),
          text('address'),
          list('pets', [
            text('kind', { 'pets/note': '{value}!', 'pets/last': '{value}' }),
            text('note'),
            text('last'),
          ]),
          text('last'),
        ],
        {
          host,
          route,
          value: {
            address: 'kept',
            code: '',
            pets: [{ kind: 'dog', note: 'Sleeps' }],
            slug: 'saved',
            title: 'Ana',
            zone: 'south',
          },
        }
      )

      await expect(control(page, 'last')).toHaveValue('Ana!')
      await expect(control(page, 'pets.0.last')).toHaveValue('dog')
      await expect(control(page, 'slug')).toHaveValue('saved')
      await expect(control(page, 'code')).toHaveValue('')
      await expect(control(page, 'zone')).toHaveValue('south')
      await expect(control(page, 'address')).toHaveValue('kept')
      await expect(control(page, 'pets.0.note')).toHaveValue('Sleeps')
      await expect.poll(reported).toEqual(['last', 'link', 'pets.0.last'])

      await control(page, 'title').fill('Bea')
      await expect(control(page, 'last')).toHaveValue('Bea!')
      await expect(control(page, 'slug')).toHaveValue('Bea!')
      await expect(control(page, 'code')).toHaveValue('Bea!')
      await expect(control(page, 'address')).toHaveValue('Bea!?')
      await control(page, 'pets.0.kind').fill('cat')
      await expect(control(page, 'pets.0.note')).toHaveValue('cat!')
    })

    // What a rule wrote is nobody's answer, whether the host has recorded it by
    // the time the next rule runs or not.
    test(`write over what another one wrote, with ${title}`, async ({
      page,
    }) => {
      await open(
        page,
        [
          text('title', {
            code: '{value}',
            link: '{value}',
            slug: '{value}',
            toys: [{ name: 'rope', size: 'long' }],
            zone: '{value}',
          }),
          text(
            'code',
            {
              pets: [
                { kind: 'dog', note: 'Sleeps', parts: [{ key: 'tail' }] },
                { kind: 'cat' },
              ],
              slug: '{value}!',
              toys: [{ name: 'ball' }],
            },
            { link: '{value}!' }
          ),
          text('zone', {
            last: '{value}',
            toys: [{ name: 'bone' }, { name: 'stick' }],
          }),
          text('slug'),
          text('link'),
          // Its own rule has written in the row it opens with by then.
          list('pets', [
            {
              ...text('kind', {
                'pets/note': '{value}!',
                'pets/parts': [{ key: '{value}' }],
              }),
              defaultValue: 'bird',
            },
            text('note'),
            list('parts', [text('key')]),
          ]),
          list('toys', [text('name'), text('size')]),
          text('last'),
        ],
        { host, route, value: { link: null, title: 'Ana' } }
      )

      await expect(control(page, 'last')).toHaveValue('Ana')
      await expect(control(page, 'slug')).toHaveValue('Ana!')
      await expect(control(page, 'link')).toHaveValue('Ana!')
      await expect(control(page, 'pets.0.note')).toHaveValue('dog!')
      await expect(control(page, 'pets.0.parts.0.key')).toHaveValue('dog')
      await expect(control(page, 'pets.1.note')).toHaveValue('cat!')
      await expect(control(page, 'pets.1.parts.0.key')).toHaveValue('cat')
      await expect(control(page, 'toys.0.name')).toHaveValue('bone')
      await expect(control(page, 'toys.0.size')).toHaveValue('')
      await expect(control(page, 'toys.1.name')).toHaveValue('stick')
    })

    test(`write in the rows another one gives, with ${title}`, async ({
      page,
    }) => {
      await open(
        page,
        [
          text('title', {
            pets: [{ kind: '{value}' }, { kind: 'cat', note: 'Eats' }],
          }),
          // It has written in the blank row too, before there were others.
          list('pets', [
            {
              ...text('kind', { 'pets/note': '{value}!' }),
              defaultValue: 'bird',
            },
            text('note'),
          ]),
        ],
        { host, route, value: { title: 'dog' } }
      )

      await expect(control(page, 'pets.0.note')).toHaveValue('dog!')
      await expect(control(page, 'pets.1.note')).toHaveValue('cat!')
    })

    test(`write the rows anew for a rule in one of them, with ${title}`, async ({
      page,
    }) => {
      await open(
        page,
        [
          text('title', { pets: [{ kind: '{value}', note: 'Eats' }] }),
          {
            ...list('pets', [
              text('kind', { 'pets/note': '{value}!', code: '{value}' }),
              text('note'),
            ]),
            advanced: { length: { min: 0 } },
          },
          text('code', { last: '{value}', pets: [{ note: 'Sleeps' }] }),
          text('last'),
        ],
        { host, route, value: { title: 'dog' } }
      )

      await expect(control(page, 'last')).toHaveValue('dog')
      await expect(control(page, 'pets.0.kind')).toHaveValue('')
      await expect(control(page, 'pets.0.note')).toHaveValue('Sleeps')
    })
  }

  for (const { host, route, title } of CONTROLLED) {
    test(`leave what the host saved when it arrives after opening, with ${title}`, async ({
      page,
    }) => {
      const reported = await open(
        page,
        [
          text('title', {
            last: '{value}',
            pets: [{ kind: '{value}' }, { kind: 'cat' }],
            slug: '{value}!',
            toys: [{ name: '{value}' }],
          }),
          text('slug'),
          {
            ...list('pets', [text('kind'), text('note')]),
            advanced: { length: { min: 0 } },
          },
          list('toys', [text('name')]),
          text('last'),
        ],
        { host, route }
      )
      await expect(control(page, 'title')).toHaveValue('')

      await write(page, {
        pets: [{ kind: 'dog' }],
        slug: 'saved',
        title: 'Ana',
        toys: [],
      })

      await expect(control(page, 'last')).toHaveValue('Ana')
      await expect(control(page, 'slug')).toHaveValue('saved')
      await expect(kinds(page)).toHaveCount(1)
      await expect(kinds(page)).toHaveValue('dog')
      await expect(control(page, 'toys.0.name')).toHaveValue('')
      await expect.poll(reported).toEqual(['last'])
    })
  }

  // A saved choice runs its rules once its options are there, and by then
  // somebody may have changed what they would write.
  const edit = async (page: Page) => {
    await control(page, 'slug').fill('mine')
    await control(page, 'code').fill('')
    await control(page, 'pets.0.kind').fill('mine')
    await page.getByRole('button', { name: 'Add a part' }).click()
    await page.getByRole('button', { name: 'Remove toys item 2' }).click()
  }

  for (const { change, host, title } of [
    { change: edit, title: 'a person changes' },
    {
      change: edit,
      host: { blank: 'missing' },
      title: 'a person changes in a host that drops what is empty',
    },
    {
      change: edit,
      host: { listens: false },
      title: 'a person changes in a host that hears of none',
    },
    {
      change: (page: Page) =>
        fill(page, {
          code: '',
          parts: [{ key: '' }, { key: '' }],
          pets: [{ kind: 'mine' }],
          slug: 'mine',
          toys: [{ name: 'ball' }],
        }),
      title: 'an agent changes',
    },
  ]) {
    test(`leave what ${title} while the options load`, async ({ page }) => {
      const load = await holdOptions(page)
      await open(
        page,
        [
          country({
            code: '{label}',
            last: '{label}',
            parts: [{ key: '{label}' }],
            pets: [{ kind: '{label}' }],
            slug: '{label}',
            toys: [{ name: '{label}' }],
          }),
          text('slug'),
          { ...text('code'), defaultValue: 'none' },
          {
            ...list('parts', [text('key')]),
            advanced: { action: 'Add a part' },
          },
          list('pets', [text('kind')]),
          text('title', { toys: [{ name: 'ball' }, { name: 'bone' }] }),
          list('toys', [text('name')]),
          text('last'),
        ],
        { host, value: { code: 'saved', country: 'co', title: 'Ana' } }
      )
      await expect(control(page, 'toys.1.name')).toHaveValue('bone')
      await change(page)
      await expect(control(page, 'toys.1.name')).toHaveCount(0)

      load()

      await expect(control(page, 'last')).toHaveValue('Colombia')
      await expect(control(page, 'slug')).toHaveValue('mine')
      await expect(control(page, 'code')).toHaveValue('')
      await expect(control(page, 'pets.0.kind')).toHaveValue('mine')
      await expect(control(page, 'toys.0.name')).toHaveValue('ball')
      await expect(control(page, 'parts.0.key')).toHaveValue('')
      await expect(control(page, 'parts.1.key')).toHaveValue('')
    })
  }

  // A rule of the row writes in the one somebody adds, and the list is still
  // somebody's.
  for (const { add, by } of [
    {
      add: (page: Page) =>
        page.getByRole('button', { name: 'Add item' }).click(),
      by: 'a person',
    },
    {
      add: (page: Page) => fill(page, { parts: [{}] }),
      by: 'an agent',
    },
  ]) {
    test(`leave a list ${by} adds a row to while the options load`, async ({
      page,
    }) => {
      const load = await holdOptions(page)
      const size = text('size', { 'parts/key': '{value}!' })
      await open(
        page,
        [
          country({ last: '{label}', parts: [{ key: '{label}' }] }),
          {
            ...list('parts', [{ ...size, defaultValue: 'small' }, text('key')]),
            advanced: { length: { min: 0 } },
          },
          text('last'),
        ],
        { value: { country: 'co' } }
      )
      await add(page)
      await expect(control(page, 'parts.0.key')).toHaveValue('small!')

      load()

      await expect(control(page, 'last')).toHaveValue('Colombia')
      await expect(control(page, 'parts.0.key')).toHaveValue('small!')
    })
  }

  // The host has recorded the rows of the first rule by the time the list in one
  // of them shows, and they are still what a rule wrote.
  test('write over a list in a row another one gave, shown since', async ({
    page,
  }) => {
    const events = captureValueChanges(page)
    const load = await holdOptions(page)
    await open(
      page,
      [
        country({ last: '{label}', pets: [{ kind: '{label}' }] }),
        text('title', { pets: [{ kind: 'dog', parts: [{ key: 'tail' }] }] }),
        list('pets', [
          {
            ...text('kind'),
            event: {
              change: [
                {
                  action: 'state',
                  state: { hidden: false },
                  target: 'pets/parts',
                  when: 'dog',
                },
              ],
            },
          },
          { ...list('parts', [text('key')]), hidden: true },
        ]),
        text('last'),
      ],
      { value: { country: 'co', title: 'Ana' } }
    )
    await expect(control(page, 'pets.0.parts.0.key')).toHaveValue('tail')

    load()

    await expect(control(page, 'last')).toHaveValue('Colombia')
    await expect(kinds(page)).toHaveValue('Colombia')
    // Told once of each: showing the list brought it no other rows.
    await expect
      .poll(() =>
        events
          .filter(({ name }) => name === 'pets.0.parts')
          .map(({ value }) => value)
      )
      .toEqual([[{ key: 'tail' }], [{}]])
  })

  test('leave what the host saved when a rule has written the same', async ({
    page,
  }) => {
    const load = await holdOptions(page)
    await open(
      page,
      [
        country({ last: '{label}', pets: [{ kind: '{label}' }], slug: 'new' }),
        text('title', {
          pets: [{ kind: 'dog' }],
          slug: 'saved',
          zone: '{value}',
        }),
        text('slug'),
        text('zone'),
        list('pets', [text('kind')]),
        text('last'),
      ],
      {
        value: {
          country: 'co',
          pets: [{ kind: 'dog' }],
          slug: 'saved',
          title: 'Ana',
        },
      }
    )
    await expect(control(page, 'zone')).toHaveValue('Ana')
    await control(page, 'title').fill('Bea')
    await expect(control(page, 'zone')).toHaveValue('Bea')

    load()

    await expect(control(page, 'last')).toHaveValue('Colombia')
    await expect(control(page, 'slug')).toHaveValue('saved')
    await expect(kinds(page)).toHaveValue('dog')
  })

  test('leave what the host hands over what another one wrote', async ({
    page,
  }) => {
    const load = await holdOptions(page)
    await open(
      page,
      [
        country({ last: '{label}', slug: '{label}' }),
        text('title', { slug: '{value}!' }),
        text('slug'),
        text('last'),
      ],
      { value: { country: 'co', title: 'Ana' } }
    )
    await expect(control(page, 'slug')).toHaveValue('Ana!')
    await write(page, { slug: 'saved' })
    await expect(control(page, 'slug')).toHaveValue('saved')

    load()

    await expect(control(page, 'last')).toHaveValue('Colombia')
    await expect(control(page, 'slug')).toHaveValue('saved')
  })

  test('leave what the form sends as the host saved it', async ({ page }) => {
    const value = { code: '', slug: 'saved', title: 'Ana' }
    await open(
      page,
      [
        text('title', { slug: '{value}!', code: '{value}!', last: '{value}' }),
        text('slug'),
        text('code'),
        text('last'),
      ],
      { route: '/', value }
    )
    await expect(control(page, 'last')).toHaveValue('Ana')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.locator('pre code')).toHaveText(
      JSON.stringify(
        { title: 'Ana', slug: 'saved', code: '', last: 'Ana' },
        null,
        2
      )
    )
  })

  // The rows are written whole: a rule that reached them would take every one.
  // A host that keeps each report under its own name has no rows for a list
  // nobody added one to or removed one from, only the fields typed in.
  for (const { saved, title, value } of [
    {
      saved: ['dog', 'cat'],
      title: 'its rows',
      value: { pets: [{ kind: 'dog' }, { kind: 'cat' }] },
    },
    {
      saved: ['dog'],
      title: 'a field of its row and no rows',
      value: { 'pets.0.kind': 'dog' },
    },
    { saved: [''], title: 'no row left', value: { pets: [] } },
  ]) {
    test(`leave a list the host saved with ${title}`, async ({ page }) => {
      const reported = await open(
        page,
        [
          text('title', { pets: [{ kind: '{value}' }], last: '{value}' }),
          list('pets', [text('kind'), text('note')]),
          text('last'),
        ],
        { value: { ...value, title: 'Ana' } }
      )

      await expect(control(page, 'last')).toHaveValue('Ana')
      await expect(kinds(page)).toHaveCount(saved.length)
      for (const [at, kind] of saved.entries()) {
        await expect(kinds(page).nth(at)).toHaveValue(kind)
      }
      await expect.poll(reported).toEqual(['last'])

      await control(page, 'title').fill('Bea')
      await expect(kinds(page)).toHaveCount(1)
      await expect(kinds(page)).toHaveValue('Bea')
    })
  }

  for (const { title, value } of [
    {
      title: 'in one piece',
      value: { groups: [{ title: 'Ana', parts: [{ key: 'saved' }] }] },
    },
    {
      title: 'field by field',
      value: { 'groups.0.title': 'Ana', 'groups.0.parts.0.key': 'saved' },
    },
  ]) {
    test(`leave the list in a row the host saved ${title}`, async ({
      page,
    }) => {
      const parts = { 'groups/parts': [{ key: '{value}' }] }
      await open(
        page,
        [
          list('groups', [
            text('title', { ...parts, 'groups/last': '{value}' }),
            list('parts', [text('key'), text('note')]),
            text('last'),
          ]),
        ],
        { value }
      )

      await expect(control(page, 'groups.0.last')).toHaveValue('Ana')
      await expect(control(page, 'groups.0.parts.0.key')).toHaveValue('saved')
    })
  }

  // A rule for empty targets takes a `null` for one somebody emptied.
  for (const { filled, host, title, value } of [
    { filled: 'Ana', host: {}, title: 'leaves out', value: {} },
    {
      filled: 'Ana',
      host: { declared: true },
      title: 'names with no value',
      value: {},
    },
    {
      filled: '',
      host: {},
      title: 'holds as null',
      value: { code: null, pets: null, slug: null },
    },
  ]) {
    test(`fill in what the host ${title}`, async ({ page }) => {
      await open(
        page,
        [
          text(
            'title',
            { slug: '{value}!', pets: [{ kind: '{value}' }] },
            { code: '{value}' }
          ),
          text('slug'),
          text('code'),
          list('pets', [text('kind'), text('note')]),
        ],
        { host, value: { ...value, title: 'Ana' } }
      )

      await expect(control(page, 'slug')).toHaveValue('Ana!')
      await expect(control(page, 'pets.0.kind')).toHaveValue('Ana')
      await expect(control(page, 'code')).toHaveValue(filled)
    })
  }

  // It has no way to show an empty answer, and sends its default for one.
  test('fill in a Yes/No the host holds empty', async ({ page }) => {
    await open(
      page,
      [
        text('title', { active: 'false' }),
        { label: 'Active', name: 'active', type: 'select/active' },
      ],
      { value: { active: '', title: 'Ana' } }
    )

    await expect(page.getByRole('combobox')).toHaveText('No')
  })

  // A row a rule gives says nothing of the fields it comes without, and the
  // host may say they are empty.
  test('leave empty what the host saves empty in a row another one gave', async ({
    page,
  }) => {
    await open(
      page,
      [
        text('title', { pets: [{}] }),
        {
          ...list('pets', [
            text('kind', { 'pets/note': '{value}!', 'pets/last': '{value}' }),
            text('note'),
            text('last'),
          ]),
          advanced: { length: { min: 0 } },
        },
      ],
      { host: { nested: true }, value: { title: 'Ana' } }
    )
    await expect(control(page, 'pets.0.note')).toHaveValue('')

    await write(page, { pets: [{ kind: 'dog', note: '' }] })

    await expect(control(page, 'pets.0.last')).toHaveValue('dog')
    await expect(control(page, 'pets.0.note')).toHaveValue('')
  })

  test('leave a row the host puts back as it was', async ({ page }) => {
    const pets = [
      { kind: 'cat', note: 'Eats' },
      { kind: 'dog', note: 'Sleeps' },
    ]
    await open(
      page,
      [
        list('pets', [
          text('kind', { 'pets/note': '{value}!', 'pets/last': '{value}' }),
          text('note'),
          text('last'),
        ]),
      ],
      { host: { nested: true }, value: { pets } }
    )
    await expect(control(page, 'pets.1.last')).toHaveValue('dog')
    await page.getByRole('button', { name: 'Remove pets item 2' }).click()
    await expect(control(page, 'pets.1.note')).toHaveCount(0)

    await write(page, { pets })

    await expect(control(page, 'pets.1.last')).toHaveValue('dog')
    await expect(control(page, 'pets.1.note')).toHaveValue('Sleeps')
  })
})
