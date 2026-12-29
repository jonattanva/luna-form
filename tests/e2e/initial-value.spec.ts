import { expect, test, type Page } from '@playwright/test'
import { inject } from './support/inject'
import { captureValueChanges, lastEventFor } from './support/value-changes'

declare global {
  interface Window {
    __lunaShown?: Record<string, string[]>
    __lunaUnasked?: string[]
  }
}

// Every text an element shows from the moment it is on the page, in order. An
// assertion that polls only sees the last one, and a form that opens blank and
// fills itself a moment later passes it.
async function recordShown(page: Page, elements: Record<string, string>) {
  await page.addInitScript((elements) => {
    const shown: Record<string, string[]> = {}
    window.__lunaShown = shown

    const sample = () => {
      for (const [name, selector] of Object.entries(elements)) {
        const element = document.querySelector(selector)
        const text =
          element instanceof HTMLInputElement
            ? element.value
            : element?.textContent
        if (typeof text === 'string' && shown[name]?.at(-1) !== text) {
          shown[name] = [...(shown[name] ?? []), text]
        }
      }
    }

    new MutationObserver(sample).observe(document, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    })
    const frame = () => {
      sample()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }, elements)
}

// Every click and change on the page that a script made and no person did.
async function recordUnasked(page: Page) {
  await page.addInitScript(() => {
    const unasked: string[] = []
    window.__lunaUnasked = unasked

    for (const type of ['change', 'click']) {
      document.addEventListener(
        type,
        (event) => {
          if (!event.isTrusted) {
            unasked.push(type)
          }
        },
        true
      )
    }
  })
}

test.describe('Form initial value (props.value)', { tag: ['@e2e'] }, () => {
  test('should render form with initial values in text inputs', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "name": "John Doe",
          "email": "john@example.com"
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "name"
                  }
                },
                "label": "Name",
                "name": "name",
                "type": "input/text",
                "required": true
              },
              {
                "advanced": {
                  "data": {
                    "testid": "email"
                  }
                },
                "label": "Email",
                "name": "email",
                "type": "input/email",
                "required": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const nameInput = page.getByTestId('name')
    const emailInput = page.getByTestId('email')

    await expect(nameInput).toHaveValue('John Doe')
    await expect(emailInput).toHaveValue('john@example.com')
  })

  test('should submit form with initial values without modification', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "name": "Jane Smith",
          "message": "Hello from initial value"
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "name"
                  }
                },
                "label": "Name",
                "name": "name",
                "type": "input/text",
                "required": true
              },
              {
                "advanced": {
                  "data": {
                    "testid": "message"
                  }
                },
                "label": "Message",
                "name": "message",
                "type": "textarea",
                "required": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const nameInput = page.getByTestId('name')
    const messageInput = page.getByTestId('message')

    await expect(nameInput).toHaveValue('Jane Smith')
    await expect(messageInput).toHaveValue('Hello from initial value')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()

    const submittedData = {
      name: 'Jane Smith',
      message: 'Hello from initial value',
    }

    await expect(page.locator('pre code')).toContainText(
      JSON.stringify(submittedData, null, 2)
    )
  })

  test('should allow modification of initial values and submit', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "name": "Initial Name",
          "email": "initial@example.com"
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "name"
                  }
                },
                "label": "Name",
                "name": "name",
                "type": "input/text",
                "required": true
              },
              {
                "advanced": {
                  "data": {
                    "testid": "email"
                  }
                },
                "label": "Email",
                "name": "email",
                "type": "input/email",
                "required": true
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const nameInput = page.getByTestId('name')
    const emailInput = page.getByTestId('email')

    await expect(nameInput).toHaveValue('Initial Name')
    await expect(emailInput).toHaveValue('initial@example.com')

    await nameInput.clear()
    await nameInput.fill('Modified Name')
    await emailInput.clear()
    await emailInput.fill('modified@example.com')

    await expect(nameInput).toHaveValue('Modified Name')
    await expect(emailInput).toHaveValue('modified@example.com')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()

    const submittedData = {
      name: 'Modified Name',
      email: 'modified@example.com',
    }

    await expect(page.locator('pre code')).toContainText(
      JSON.stringify(submittedData, null, 2)
    )
  })

  test('should render form with initial value for select field', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "country": "us"
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "country"
                  }
                },
                "label": "Country",
                "name": "country",
                "type": "select",
                "required": true,
                "source": [
                  { "label": "United States", "value": "us" },
                  { "label": "Canada", "value": "ca" },
                  { "label": "Mexico", "value": "mx" }
                ]
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.getByRole('combobox')).toContainText('United States')
  })

  test('should render form with initial value for checkbox', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "terms": true
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "terms"
                  }
                },
                "label": "Accept terms and conditions",
                "name": "terms",
                "type": "checkbox"
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const checkbox = page.getByTestId('terms')
    await expect(checkbox).toBeChecked()
  })

  test('should render form with partial initial values', async ({ page }) => {
    await inject(
      page,
      `{
        "value": {
          "name": "Partial User"
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "name"
                  }
                },
                "label": "Name",
                "name": "name",
                "type": "input/text",
                "required": true
              },
              {
                "advanced": {
                  "data": {
                    "testid": "email"
                  }
                },
                "label": "Email",
                "name": "email",
                "type": "input/email",
                "required": true,
                "validation": {
                  "required": "Email is required"
                }
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const nameInput = page.getByTestId('name')
    const emailInput = page.getByTestId('email')

    await expect(nameInput).toHaveValue('Partial User')
    await expect(emailInput).toHaveValue('')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(
      page.getByText('Email is required', { exact: true })
    ).toBeVisible()
  })

  test('should render form with initial value for radio group', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "plan": "premium"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Plan",
                "name": "plan",
                "type": "radio",
                "required": true,
                "source": [
                  { "label": "Basic", "value": "basic" },
                  { "label": "Premium", "value": "premium" },
                  { "label": "Enterprise", "value": "enterprise" }
                ]
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const premiumRadio = page.getByRole('radio', { name: 'Premium' })
    await expect(premiumRadio).toBeChecked()

    const basicRadio = page.getByRole('radio', { name: 'Basic' })
    await expect(basicRadio).not.toBeChecked()
  })

  test('should render form with initial values for multiple field types', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "name": "Complete User",
          "email": "complete@example.com",
          "year": "2028",
          "newsletter": true
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "name"
                  }
                },
                "label": "Name",
                "name": "name",
                "type": "input/text",
                "required": true
              },
              {
                "advanced": {
                  "data": {
                    "testid": "email"
                  }
                },
                "label": "Email",
                "name": "email",
                "type": "input/email",
                "required": true
              },
              {
                "label": "Year",
                "name": "year",
                "type": "select/year",
                "required": true,
                "advanced": { "length": { "min": 2026, "max": 2032 } }
              },
              {
                "advanced": {
                  "data": {
                    "testid": "newsletter"
                  }
                },
                "label": "Subscribe to newsletter",
                "name": "newsletter",
                "type": "checkbox"
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const nameInput = page.getByTestId('name')
    const emailInput = page.getByTestId('email')
    const newsletterCheckbox = page.getByTestId('newsletter')

    await expect(nameInput).toHaveValue('Complete User')
    await expect(emailInput).toHaveValue('complete@example.com')
    await expect(page.getByRole('combobox').first()).toContainText('2028')
    await expect(newsletterCheckbox).toBeChecked()

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()
  })

  test('should allow changing select value on first interaction when form has initial values', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "country": "us"
        },
        "sections": [
          {
            "fields": [
              {
                "label": "Country",
                "name": "country",
                "type": "select",
                "required": true,
                "source": [
                  { "label": "United States", "value": "us" },
                  { "label": "Canada", "value": "ca" },
                  { "label": "Mexico", "value": "mx" }
                ]
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    await expect(page.getByRole('combobox')).toContainText('United States')

    await page.getByRole('combobox').click()
    await page.getByRole('option', { name: 'Canada' }).click()

    await expect(page.getByRole('combobox')).toContainText('Canada')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.getByText('Form submitted successfully')).toBeVisible()

    await expect(page.locator('pre code')).toContainText('"country": "ca"')
  })

  test('should allow clearing initial value in text input on first interaction', async ({
    page,
  }) => {
    await inject(
      page,
      `{
        "value": {
          "username": "initial_value"
        },
        "sections": [
          {
            "fields": [
              {
                "advanced": {
                  "data": {
                    "testid": "username"
                  }
                },
                "label": "Username",
                "name": "username",
                "type": "input/text",
                "required": false
              }
            ]
          }
        ]
      }`
    )

    await page.goto('')

    const usernameInput = page.getByTestId('username')

    // Verify initial value is set
    await expect(usernameInput).toHaveValue('initial_value')

    // Clear the input (simulating user pressing backspace/delete)
    await usernameInput.clear()

    // Verify the input is now empty
    await expect(usernameInput).toHaveValue('')

    // Type a new value to ensure input is fully functional
    await usernameInput.fill('new_value')
    await expect(usernameInput).toHaveValue('new_value')
  })

  // What the host holds is what the field shows from the start. Blank until an
  // effect ran, it was a field on screen that a person could type in and see
  // overwritten.
  for (const route of ['/', '/reactive']) {
    test(`shows the value it is given and nothing before it, in ${route}`, async ({
      page,
    }) => {
      const text = (name: string, rest: object = {}) => ({
        label: name,
        name,
        type: 'input/text',
        ...rest,
      })
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                text('given'),
                text('over', { defaultValue: 'guest' }),
                text('default', {
                  defaultValue: 'guest',
                  description: 'Bye {value}',
                }),
                text('emptied', { defaultValue: 'guest' }),
                text('blank'),
                text('told', { description: 'Hello {value}' }),
                {
                  label: 'Day',
                  name: 'day',
                  type: 'input/date',
                  advanced: { format: 'dd/MM/yyyy' },
                  description: 'On {value}',
                },
                {
                  label: 'Pets',
                  name: 'pets',
                  type: 'list',
                  advanced: { collapsed: true, preview: { label: 'kind' } },
                  fields: [text('kind'), text('note')],
                },
              ],
            },
          ],
          value: {
            day: '05/10/2026',
            emptied: '',
            given: 'Ana',
            over: 'Bea',
            pets: [{ kind: 'dog', note: 'Sleeps' }],
            told: 'Eva',
          },
        })
      )
      await recordShown(page, {
        blank: 'input[name="blank"]',
        day: 'input[name="day"]',
        dayTold: '[data-field-name="day"] p',
        default: 'input[name="default"]',
        defaultTold: '[data-field-name="default"] p',
        emptied: 'input[name="emptied"]',
        given: 'input[name="given"]',
        header: '[data-slot="list-item-card"] button[aria-expanded] span',
        note: 'input[name="pets.0.note"]',
        over: 'input[name="over"]',
        told: '[data-field-name="told"] p',
      })
      await page.goto(route)

      await expect(page.locator('input[name="given"]')).toHaveValue('Ana')
      await expect(page.getByText('Hello Eva')).toBeVisible()
      await expect(page.locator('input[name="pets.0.note"]')).toHaveValue(
        'Sleeps'
      )
      expect(await page.evaluate(() => window.__lunaShown)).toEqual({
        blank: [''],
        day: ['05/10/2026'],
        dayTold: ['On 2026-10-05'],
        default: ['guest'],
        defaultTold: ['Bye guest'],
        emptied: ['guest'],
        given: ['Ana'],
        header: ['dog'],
        note: ['Sleeps'],
        over: ['Bea'],
        told: ['Hello Eva'],
      })
    })
  }

  // One rule hides the field and another shows it, whichever runs first: it never
  // left the screen, and what it opened with is still there. Taken out of the
  // form by the first rule, it was on screen blank and was sent blank.
  for (const isFirst of [true, false]) {
    const arrange = (rules: object[], fields: object[]) =>
      isFirst ? [...rules, ...fields] : [...fields, ...rules]

    test(`keeps what one rule hides and another shows, both run ${isFirst ? 'before' : 'after'} it`, async ({
      page,
    }) => {
      const events = captureValueChanges(page)
      const text = (name: string, rest: object = {}) => ({
        label: name,
        name,
        type: 'input/text',
        ...rest,
      })
      const decide = (hidden: boolean, target: string[]) => ({
        event: {
          change: [{ action: 'state', target, state: { hidden }, when: 'x' }],
        },
      })
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                ...arrange(
                  [
                    text('hides', decide(true, ['size', 'color'])),
                    text('shows', decide(false, ['size', 'color'])),
                  ],
                  [text('size'), text('color', { defaultValue: 'red' })]
                ),
                {
                  label: 'Pets',
                  name: 'pets',
                  type: 'list',
                  fields: arrange(
                    [
                      text('hides', decide(true, ['pets/kind'])),
                      text('shows', decide(false, ['pets/kind'])),
                    ],
                    [text('kind')]
                  ),
                },
                text('last'),
              ],
            },
          ],
          value: {
            hides: 'x',
            pets: [{ hides: 'x', kind: 'dog', shows: 'x' }],
            shows: 'x',
            size: 'XL',
          },
        })
      )
      await recordShown(page, {
        color: 'input[name="color"]',
        kind: 'input[name="pets.0.kind"]',
        size: 'input[name="size"]',
      })
      await page.goto('/reactive')

      // The first thing the host hears of is the first thing a person does.
      await page.locator('input[name="last"]').fill('x')
      await expect.poll(() => events.map(({ name }) => name)).toEqual(['last'])
      expect(await page.evaluate(() => window.__lunaShown)).toEqual({
        color: ['red'],
        kind: ['dog'],
        size: ['XL'],
      })

      await page.getByRole('button', { name: 'Submit' }).click()
      await expect(page.locator('pre code')).toContainText('"size": "XL"')
      await expect(page.locator('pre code')).toContainText('"color": "red"')
      await expect(page.locator('pre code')).toContainText('"kind": "dog"')
    })
  }

  // A blank the host hands is a blank from the start. Taken for no value at all,
  // what asks for something other than a blank showed for a moment.
  test('reads a blank as one in the header of a row before anything runs', async ({
    page,
  }) => {
    const noted = { field: 'note', operator: 'neq', value: '' }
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
                advanced: {
                  collapsed: true,
                  preview: { badge: { label: 'Noted', when: noted } },
                },
                fields: [
                  { label: 'Kind', name: 'kind', type: 'input/text' },
                  { label: 'Note', name: 'note', type: 'input/text' },
                ],
              },
            ],
          },
        ],
        value: {
          pets: [
            { kind: 'dog', note: '' },
            { kind: 'cat', note: 'Eats' },
          ],
        },
      })
    )
    await recordShown(page, { dog: '[data-slot="list-item-card"]' })
    await page.goto('/')

    const cards = page.locator('[data-slot="list-item-card"]')
    await expect(cards.nth(1).getByText('Noted')).toBeVisible()
    await expect(page.locator('input[name="pets.0.kind"]')).toHaveValue('dog')
    const { dog } = await page.evaluate(() => window.__lunaShown ?? {})
    expect(dog.filter((text) => text.includes('Noted'))).toEqual([])
  })

  // Handed its value once it is on the page, a control takes it for a change and
  // tells the page: a radio or a checkbox clicks itself, and a menu that was
  // closing on a click of the person's stays open.
  for (const route of ['/', '/reactive']) {
    test(`opens without a click or a change nobody made, in ${route}`, async ({
      page,
    }) => {
      const source = [
        { label: 'One', value: 'one' },
        { label: 'Two', value: 'two' },
      ]
      await inject(
        page,
        JSON.stringify({
          sections: [
            {
              fields: [
                { label: 'Radio', name: 'radio', source, type: 'radio' },
                { label: 'Check', name: 'check', type: 'checkbox' },
                { label: 'Select', name: 'select', source, type: 'select' },
                { label: 'Last', name: 'last', type: 'input/text' },
              ],
            },
          ],
          value: { check: true, radio: 'two', select: 'two' },
        })
      )
      await recordUnasked(page)
      await page.goto(route)

      await expect(page.getByRole('radio', { name: 'Two' })).toBeChecked()
      await expect(page.getByRole('checkbox')).toBeChecked()
      await expect(page.getByRole('combobox')).toHaveText('Two')
      await page.locator('input[name="last"]').click()
      expect(await page.evaluate(() => window.__lunaUnasked)).toEqual([])
    })
  }

  // The host has the rows where they are now. Asked for the place its row opened
  // in, the field would show for a moment what the next one holds.
  test('shows nothing of the next row when a rule brings it back in one that moved up', async ({
    page,
  }) => {
    await inject(
      page,
      JSON.stringify({
        host: { nested: true },
        sections: [
          {
            fields: [
              {
                label: 'Pets',
                name: 'pets',
                type: 'list',
                fields: [
                  {
                    label: 'Kind',
                    name: 'kind',
                    type: 'input/text',
                    event: {
                      change: [
                        {
                          action: 'state',
                          target: 'pets/note',
                          state: { hidden: true },
                          when: 'fish',
                        },
                      ],
                    },
                  },
                  { label: 'Note', name: 'note', type: 'input/text' },
                ],
              },
            ],
          },
        ],
        value: {
          pets: [
            { kind: 'dog', note: 'Sleeps' },
            { kind: 'cat', note: 'Eats' },
            { kind: 'bird', note: 'Sings' },
          ],
        },
      })
    )
    const kind = page.locator('input[name="pets.0.kind"]')
    const note = page.locator('input[name="pets.0.note"]')
    await recordShown(page, { note: 'input[name="pets.0.note"]' })
    await page.goto('/reactive')
    await expect(note).toHaveValue('Sleeps')
    await page.getByRole('button', { name: 'Remove Pets item 1' }).click()
    await expect(note).toHaveValue('Eats')
    await kind.fill('fish')
    await expect(note).toHaveCount(0)

    await kind.fill('cat')

    await expect(note).toHaveValue('')
    expect(await page.evaluate(() => window.__lunaShown)).toEqual({
      note: ['Sleeps', 'Eats', ''],
    })
  })

  // Neither host here has said what it holds since the form opened, and what it
  // opened with is not what the form holds any more.
  for (const [title, route, host] of [
    ['a host that never answers', '/', {}],
    ['a host that has yet to answer', '/reactive', { holdEcho: true }],
  ] as const) {
    test(`shows what a rule writes over it on opening, with ${title}`, async ({
      page,
    }) => {
      const events = captureValueChanges(page)
      const copy = (target: string) => ({
        event: {
          change: [{ action: 'value', value: { [target]: '{value}!' } }],
        },
      })
      const text = (name: string, rest: object = {}) => ({
        label: name,
        name,
        type: 'input/text',
        ...rest,
      })
      await inject(
        page,
        JSON.stringify({
          host,
          sections: [
            {
              fields: [
                text('title', copy('slug')),
                text('slug'),
                {
                  label: 'Pets',
                  name: 'pets',
                  type: 'list',
                  fields: [text('kind', copy('pets/note')), text('note')],
                },
              ],
            },
          ],
          value: {
            pets: [{ kind: 'dog', note: 'Sleeps' }],
            slug: 'saved',
            title: 'Ana',
          },
        })
      )
      await page.goto(route)

      await expect(page.locator('input[name="slug"]')).toHaveValue('Ana!')
      await expect(page.locator('input[name="pets.0.note"]')).toHaveValue(
        'dog!'
      )
      await expect.poll(() => lastEventFor(events, 'slug')?.value).toBe('Ana!')
      await expect
        .poll(() => lastEventFor(events, 'pets.0.note')?.value)
        .toBe('dog!')
    })

    test(`shows nothing once a rule leaves it with no value, with ${title}`, async ({
      page,
    }) => {
      const text = (name: string, rest: object = {}) => ({
        label: name,
        name,
        type: 'input/text',
        ...rest,
      })
      await inject(
        page,
        JSON.stringify({
          host,
          sections: [
            {
              fields: [
                text('reset', {
                  event: {
                    change: [{ action: 'value', value: { slug: null } }],
                  },
                }),
                text('slug', { description: 'Lives at /{value}' }),
              ],
            },
          ],
          value: { slug: 'saved' },
        })
      )
      await page.goto(route)
      await expect(page.locator('input[name="slug"]')).toHaveValue('saved')
      await expect(page.getByText('Lives at /saved')).toBeVisible()

      await page.locator('input[name="reset"]').fill('yes')

      await expect(page.locator('input[name="slug"]')).toHaveValue('')
      await expect(page.getByText('Lives at /', { exact: true })).toBeVisible()
    })
  }

  test('says nothing of what a rule writes on opening when the host has it', async ({
    page,
  }) => {
    const events = captureValueChanges(page)
    await inject(
      page,
      JSON.stringify({
        sections: [
          {
            fields: [
              {
                label: 'Title',
                name: 'title',
                type: 'input/text',
                event: {
                  change: [{ action: 'value', value: { slug: '{value}!' } }],
                },
              },
              { label: 'Slug', name: 'slug', type: 'input/text' },
              { label: 'Last', name: 'last', type: 'input/text' },
            ],
          },
        ],
        value: { slug: 'Ana!', title: 'Ana' },
      })
    )
    await page.goto('/reactive')
    await expect(page.locator('input[name="slug"]')).toHaveValue('Ana!')

    // The first thing the host hears of is the first thing a person does.
    await page.locator('input[name="last"]').fill('x')
    await expect.poll(() => events.map(({ name }) => name)).toEqual(['last'])
  })

  test('sends what a rule writes over it on opening', async ({ page }) => {
    await inject(
      page,
      JSON.stringify({
        sections: [
          {
            fields: [
              {
                label: 'Title',
                name: 'title',
                type: 'input/text',
                event: {
                  change: [{ action: 'value', value: { slug: '{value}!' } }],
                },
              },
              { label: 'Slug', name: 'slug', type: 'input/text' },
            ],
          },
        ],
        value: { slug: 'saved', title: 'Ana' },
      })
    )
    await page.goto('/')
    await expect(page.locator('input[name="title"]')).toHaveValue('Ana')

    await page.getByRole('button', { name: 'Submit' }).click()

    await expect(page.locator('pre code')).toContainText(
      JSON.stringify({ title: 'Ana', slug: 'Ana!' }, null, 2)
    )
  })
})
