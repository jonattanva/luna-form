import { z } from 'zod'
import {
  buildFormSchema,
  buildSchema,
  collectIssues,
  flatten,
  getSchema,
  inRow,
} from '@/packages/luna-core/src/util/schema'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi,
  type MockInstance,
} from 'vitest'
import type {
  AssertRule,
  Field,
  Fields,
  List,
  Sections,
  Validation,
  WhenClause,
  WhenRule,
} from '@/packages/luna-core/src/type'

describe('declarative validation vocabulary', () => {
  test('requiredWhen makes a field required only when the condition holds', () => {
    const sections: Sections = [
      {
        fields: [
          { name: 'authType', type: 'select' },
          {
            name: 'token',
            type: 'input',
            validation: {
              requiredWhen: {
                field: 'authType',
                operator: 'eq',
                value: 'bearer',
                message: 'Provide the access token',
              },
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    expect(schema.safeParse({ authType: 'none' }).success).toBe(true)
    expect(schema.safeParse({ authType: 'bearer', token: 'abc' }).success).toBe(
      true
    )

    const missing = schema.safeParse({ authType: 'bearer' })
    expect(missing.success).toBe(false)
    if (!missing.success) {
      expect(collectIssues(missing.error)).toContainEqual({
        path: 'token',
        message: 'Provide the access token',
      })
    }
  })

  test('requiredWhen with multiple rules ORs the conditions', () => {
    const sections: Sections = [
      {
        fields: [
          { name: 'authType', type: 'select' },
          {
            name: 'secret',
            type: 'input',
            validation: {
              requiredWhen: [
                { field: 'authType', operator: 'eq', value: 'basic' },
                { field: 'authType', operator: 'eq', value: 'oauth2' },
              ],
              required: 'Secret is required',
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)
    expect(schema.safeParse({ authType: 'none' }).success).toBe(true)
    expect(schema.safeParse({ authType: 'basic' }).success).toBe(false)
    expect(schema.safeParse({ authType: 'oauth2' }).success).toBe(false)
  })

  test('requiredWhen resolves the condition field in item scope inside lists', () => {
    // conditional-shaped: value is required unless operator is truthy/exists.
    const sections = [
      {
        fields: [
          {
            name: 'rules',
            type: 'list',
            fields: [
              {
                name: 'operator',
                type: 'select',
              },
              {
                name: 'value',
                type: 'input',
                validation: {
                  requiredWhen: {
                    field: 'operator',
                    operator: 'nin',
                    value: ['truthy', 'exists'],
                    message: 'Enter the value to compare against',
                  },
                },
              },
            ],
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections as unknown as Sections)

    expect(
      schema.safeParse({ rules: [{ operator: 'truthy', value: '' }] }).success
    ).toBe(true)

    const missing = schema.safeParse({
      rules: [{ operator: 'eq', value: '' }],
    })
    expect(missing.success).toBe(false)
    if (!missing.success) {
      expect(collectIssues(missing.error)).toContainEqual({
        path: 'rules.0.value',
        message: 'Enter the value to compare against',
      })
    }
  })

  // The form's submit reads every field by its whole name, out of flat data:
  // a row's leaves come renamed into their row, and so do the fields their
  // rules compare them to.
  test('should read the rules of a row in its own row, as the form submits it', () => {
    const leaves: Field[] = [
      { name: 'mode', type: 'input' },
      {
        name: 'value',
        type: 'input',
        validation: {
          requiredWhen: { field: 'mode', operator: 'eq', value: 'strict' },
        },
      },
      {
        name: 'limit',
        type: 'input',
        validation: {
          rules: [
            {
              assert: 'required',
              message: 'Give a limit',
              when: { all: [{ field: 'mode', operator: 'eq', value: 'cap' }] },
            },
          ],
        },
      },
      {
        name: 'confirm',
        type: 'input',
        validation: {
          custom: { field: 'value', message: 'Does not match' },
        },
      },
    ]
    const fields = [3, 7].flatMap((row) =>
      leaves.map((leaf) => inRow(leaf, `items.${row}`))
    )
    const schema = buildSchema(
      Object.fromEntries(
        fields.map((field) => [field.name, z.string().optional()])
      ),
      fields
    )

    // Row 3 sets the mode that requires its value; row 7 does not, and the
    // mode of a row never reaches the other.
    const result = schema.safeParse({
      'items.3.mode': 'strict',
      'items.3.value': '',
      'items.3.confirm': '',
      'items.7.mode': 'cap',
      'items.7.value': 'a',
      'items.7.confirm': 'a',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(flatten(result.error)).toEqual({
        'items.3.value': ['This field is required'],
        'items.7.limit': ['Give a limit'],
      })
    }
  })

  test('pattern validates format and honors allowInterpolation', () => {
    const sections: Sections = [
      {
        fields: [
          {
            name: 'url',
            type: 'input',
            validation: {
              pattern: {
                regex: '^https?://',
                allowInterpolation: true,
                message: 'Web address must start with http:// or https://',
              },
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    expect(schema.safeParse({ url: 'https://example.com' }).success).toBe(true)
    expect(schema.safeParse({ url: '' }).success).toBe(true) // empty is required's job
    expect(schema.safeParse({ url: 'https://{host}/path' }).success).toBe(true)
    expect(schema.safeParse({ url: 'ftp://example.com' }).success).toBe(false)
  })

  test('list length.min enforces a minimum number of items', () => {
    const sections: Sections = [
      {
        fields: [
          {
            name: 'rules',
            type: 'list',
            advanced: { length: { min: 1 } },
            validation: {
              length: { min: 'Add at least one condition' },
            },
            fields: [{ name: 'label', type: 'input' }],
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    expect(schema.safeParse({ rules: [{ label: 'a' }] }).success).toBe(true)

    const empty = schema.safeParse({ rules: [] })
    expect(empty.success).toBe(false)
    if (!empty.success) {
      expect(collectIssues(empty.error)).toContainEqual({
        path: 'rules',
        message: 'Add at least one condition',
      })
    }
  })

  test('rules DSL: oneOf whitelists a value', () => {
    const sections: Sections = [
      {
        fields: [
          {
            name: 'operator',
            type: 'select',
            validation: {
              rules: [
                {
                  assert: 'oneOf',
                  value: ['eq', 'neq', 'gt'],
                  message: 'Choose a valid operator',
                },
              ],
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)
    expect(schema.safeParse({ operator: 'eq' }).success).toBe(true)
    expect(schema.safeParse({ operator: 'like' }).success).toBe(false)
  })

  test('rules DSL: a when-gated assertion only fires when the gate holds', () => {
    const sections: Sections = [
      {
        fields: [
          { name: 'kind', type: 'select' },
          {
            name: 'port',
            type: 'input/number',
            validation: {
              rules: [
                {
                  when: { field: 'kind', operator: 'eq', value: 'custom' },
                  assert: 'required',
                  message: 'Port is required for custom connections',
                },
              ],
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)
    expect(schema.safeParse({ kind: 'default' }).success).toBe(true)
    expect(schema.safeParse({ kind: 'custom' }).success).toBe(false)
    expect(schema.safeParse({ kind: 'custom', port: 8080 }).success).toBe(true)
  })

  test('requiredWhen treats a whitespace-only value as empty (hasValue trims)', () => {
    // A `radio` value is not trimmed by getSchema, so the whitespace reaches
    // hasValue intact and exercises its own trim.
    const sections: Sections = [
      {
        fields: [
          { name: 'trigger', type: 'select' },
          {
            name: 'answer',
            type: 'radio',
            validation: {
              requiredWhen: {
                field: 'trigger',
                operator: 'eq',
                value: 'yes',
                message: 'Answer is required',
              },
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    // Condition not met -> whitespace is fine.
    expect(schema.safeParse({ trigger: 'no', answer: '   ' }).success).toBe(
      true
    )

    // Condition met + whitespace-only -> treated as empty -> required fires.
    const blank = schema.safeParse({ trigger: 'yes', answer: '   ' })
    expect(blank.success).toBe(false)
    if (!blank.success) {
      expect(collectIssues(blank.error)).toContainEqual({
        path: 'answer',
        message: 'Answer is required',
      })
    }

    expect(schema.safeParse({ trigger: 'yes', answer: 'ok' }).success).toBe(
      true
    )
  })

  test('new operators: truthy gate drives a requiredWhen', () => {
    const sections: Sections = [
      {
        fields: [
          { name: 'enabled', type: 'select/active' },
          {
            name: 'endpoint',
            type: 'input',
            validation: {
              requiredWhen: {
                field: 'enabled',
                operator: 'truthy',
                message: 'Endpoint is required when enabled',
              },
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)
    expect(schema.safeParse({ enabled: false }).success).toBe(true)
    expect(schema.safeParse({ enabled: true }).success).toBe(false)
    expect(
      schema.safeParse({ enabled: true, endpoint: 'https://x' }).success
    ).toBe(true)
  })

  test('new operators: empty gates an all-clause "at least one secret" rule', () => {
    // The webhook secret case: `secretKey` is required when security uses a
    // secret key AND no persisted `secretKeyPrefix` marker is present. After
    // save the prefix stands in for the (cleared) plaintext key, so the `empty`
    // gate goes false and the requirement lifts.
    const sections: Sections = [
      {
        fields: [
          { name: 'security', type: 'select' },
          { name: 'secretKeyPrefix', type: 'input', hidden: true },
          {
            name: 'secretKey',
            type: 'input',
            validation: {
              rules: [
                {
                  when: {
                    all: [
                      {
                        field: 'security',
                        operator: 'eq',
                        value: 'with-secret-key',
                      },
                      { field: 'secretKeyPrefix', operator: 'empty' },
                    ],
                  },
                  assert: 'required',
                  message: 'Enter the secret key to sign or verify your data',
                },
              ],
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    // Security off -> no secret needed.
    expect(schema.safeParse({ security: 'none' }).success).toBe(true)

    // Security on, no prefix and no key -> required fires.
    const missing = schema.safeParse({ security: 'with-secret-key' })
    expect(missing.success).toBe(false)
    if (!missing.success) {
      expect(collectIssues(missing.error)).toContainEqual({
        path: 'secretKey',
        message: 'Enter the secret key to sign or verify your data',
      })
    }

    // Security on + plaintext key provided -> satisfied.
    expect(
      schema.safeParse({ security: 'with-secret-key', secretKey: 's3cret' })
        .success
    ).toBe(true)

    // Security on + persisted prefix (post-save) -> `empty` false, rule lifts.
    expect(
      schema.safeParse({ security: 'with-secret-key', secretKeyPrefix: 'whk_' })
        .success
    ).toBe(true)
  })

  test('requiredWhen on nested (dotted) fields validates the nested config', () => {
    // The web-request auth case: hidden nested credentials required only for the
    // chosen authType, matching against the nested config the runtime persists.
    const sections: Sections = [
      {
        fields: [
          { name: 'authType', type: 'select' },
          {
            name: 'basicAuth.username',
            type: 'input',
            hidden: true,
            validation: {
              requiredWhen: {
                field: 'authType',
                operator: 'eq',
                value: 'basic',
              },
              required: 'Username is required for Basic Auth',
            },
          },
          {
            name: 'basicAuth.password',
            type: 'input',
            hidden: true,
            validation: {
              requiredWhen: {
                field: 'authType',
                operator: 'eq',
                value: 'basic',
              },
              required: 'Password is required for Basic Auth',
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    // No auth -> the whole nested group is absent -> valid.
    expect(schema.safeParse({ authType: 'none' }).success).toBe(true)

    // basic + only username -> password fires with the NESTED path and the
    // form.json message.
    const partial = schema.safeParse({
      authType: 'basic',
      basicAuth: { username: 'u' },
    })
    expect(partial.success).toBe(false)
    if (!partial.success) {
      expect(collectIssues(partial.error)).toContainEqual({
        path: 'basicAuth.password',
        message: 'Password is required for Basic Auth',
      })
    }

    expect(
      schema.safeParse({
        authType: 'basic',
        basicAuth: { username: 'u', password: 'p' },
      }).success
    ).toBe(true)
  })

  test('pattern allowInterpolation also exempts @-reference expressions', () => {
    const sections: Sections = [
      {
        fields: [
          {
            name: 'url',
            type: 'input/expression',
            validation: {
              pattern: {
                regex: '^https?://',
                allowInterpolation: true,
                message: 'Web address must start with http:// or https://',
              },
            },
          },
        ],
      },
    ]

    const schema = buildFormSchema(sections)

    expect(schema.safeParse({ url: 'https://api.example.com' }).success).toBe(
      true
    )
    // `@`-references are resolved at run time, so the scheme check is skipped.
    expect(schema.safeParse({ url: '@Trigger.url' }).success).toBe(true)
    expect(schema.safeParse({ url: 'example.com' }).success).toBe(false)
  })

  // A pattern reads each value afresh: `y` anchors the match at the start, and
  // `g` carries no position from one value to the next.
  test('pattern flags read each value as a new expression does', () => {
    const schemaWith = (flags: string) =>
      buildFormSchema([
        {
          fields: [
            {
              name: 'code',
              type: 'input/text',
              validation: {
                pattern: { regex: 'abc', flags, message: 'Invalid code' },
              },
            },
          ],
        },
      ])

    const sticky = schemaWith('y')
    expect(sticky.safeParse({ code: 'abcx' }).success).toBe(true)
    expect(sticky.safeParse({ code: 'xabc' }).success).toBe(false)

    const global = schemaWith('g')
    expect(global.safeParse({ code: 'abc' }).success).toBe(true)
    expect(global.safeParse({ code: 'abc' }).success).toBe(true)
  })

  // A pattern that does not compile is a bug in the definition, not in the
  // value. It has to hold the value back with the rule's own message, as a
  // mismatch does, rather than throw out of `safeParse`: on a rendered form
  // that exception escaped the submit and unmounted the whole form.
  describe('a pattern that does not compile', () => {
    let consoleError: MockInstance<typeof console.error>

    beforeEach(() => {
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
      consoleError.mockRestore()
    })

    const issuesFor = (validation: Validation, code: string) => {
      const result = buildFormSchema([
        { fields: [{ name: 'code', type: 'input/text', validation }] },
      ]).safeParse({ code })

      return result.success ? [] : collectIssues(result.error)
    }

    test('should hold a value back with its message instead of throwing', () => {
      const validation = { pattern: { regex: '(', message: 'Invalid code' } }

      expect(issuesFor(validation, 'abc')).toEqual([
        { path: 'code', message: 'Invalid code' },
      ])
    })

    test('should hold a value back when its flags do not compile', () => {
      const validation = {
        pattern: { regex: '^a', flags: 'zz', message: 'Invalid code' },
      }

      expect(issuesFor(validation, 'abc')).toEqual([
        { path: 'code', message: 'Invalid code' },
      ])
    })

    test('should hold a value back for a pattern among the rules', () => {
      const validation: Validation = {
        rules: [
          { assert: 'pattern', value: { regex: '(' }, message: 'Invalid code' },
        ],
      }

      expect(issuesFor(validation, 'abc')).toEqual([
        { path: 'code', message: 'Invalid code' },
      ])
    })

    test('should still leave an empty value to required', () => {
      const validation = { pattern: { regex: '(', message: 'Invalid code' } }

      expect(issuesFor(validation, '')).toEqual([])
    })

    test('should tell whoever wrote it which pattern does not compile', () => {
      issuesFor({ pattern: { regex: '^(abc', message: 'Invalid code' } }, 'abc')

      expect(consoleError).toHaveBeenCalledWith(
        '[Luna Form]',
        expect.stringContaining('^(abc'),
        expect.anything()
      )
    })
  })

  // Every assertion of `rules` and every form of its `when`, as the validation
  // page lists them: a value on the bound passes, one past it is held back with
  // the rule's message, and a gate that does not hold leaves the value alone.
  describe('rules assertions on their bounds', () => {
    type Value = number | string | string[]

    const issuesFor = (type: Field['type'], rule: AssertRule, value: Value) => {
      const result = buildFormSchema([
        {
          fields: [
            { name: 'kind', type: 'select' },
            { name: 'tier', type: 'select' },
            { name: 'value', type, validation: { rules: [rule] } },
          ],
        },
      ]).safeParse({ kind: 'custom', tier: 'basic', value })

      return result.success ? [] : collectIssues(result.error)
    }

    type Bound = [string, Field['type'], Value, Value]

    const failed = [{ path: 'value', message: 'Out of bounds' }]

    test.each([
      ['a number', 'input/number', 3, 2],
      ['a string', 'input/text', 'abc', 'ab'],
      ['an array', 'chips', ['a', 'b', 'c'], ['a', 'b']],
    ] satisfies Bound[])(
      'min should pass %s on its bound and hold back one below it',
      (_, type, bound, below) => {
        const rule: AssertRule = {
          assert: 'min',
          value: 3,
          message: 'Out of bounds',
        }

        expect(issuesFor(type, rule, bound)).toEqual([])
        expect(issuesFor(type, rule, below)).toEqual(failed)
      }
    )

    test.each([
      ['a number', 'input/number', 3, 4],
      ['a string', 'input/text', 'abc', 'abcd'],
      ['an array', 'chips', ['a', 'b', 'c'], ['a', 'b', 'c', 'd']],
    ] satisfies Bound[])(
      'max should pass %s on its bound and hold back one above it',
      (_, type, bound, above) => {
        const rule: AssertRule = {
          assert: 'max',
          value: 3,
          message: 'Out of bounds',
        }

        expect(issuesFor(type, rule, bound)).toEqual([])
        expect(issuesFor(type, rule, above)).toEqual(failed)
      }
    )

    test('minItems should pass an array on its bound and hold back one below it', () => {
      const rule: AssertRule = {
        assert: 'minItems',
        value: 2,
        message: 'Out of bounds',
      }

      expect(issuesFor('chips', rule, ['a', 'b'])).toEqual([])
      expect(issuesFor('chips', rule, ['a'])).toEqual(failed)
    })

    test('maxItems should pass an array on its bound and hold back one above it', () => {
      const rule: AssertRule = {
        assert: 'maxItems',
        value: 2,
        message: 'Out of bounds',
      }

      expect(issuesFor('chips', rule, ['a', 'b'])).toEqual([])
      expect(issuesFor('chips', rule, ['a', 'b', 'c'])).toEqual(failed)
    })

    // The data the gates read is `kind: 'custom'` and `tier: 'basic'`.
    const custom: WhenRule = { field: 'kind', operator: 'eq', value: 'custom' }
    const premium: WhenRule = {
      field: 'tier',
      operator: 'eq',
      value: 'premium',
    }
    const basic: WhenRule = { field: 'tier', operator: 'eq', value: 'basic' }

    const gated = (when: WhenClause): AssertRule => ({
      when,
      assert: 'min',
      value: 3,
      message: 'Out of bounds',
    })

    test('a when array should not run the assertion when one condition is false', () => {
      expect(issuesFor('input/number', gated([custom, premium]), 2)).toEqual([])
    })

    test('a when array should run the assertion when every condition holds', () => {
      expect(issuesFor('input/number', gated([custom, basic]), 2)).toEqual(
        failed
      )
    })

    test('a when any should run the assertion when exactly one condition holds', () => {
      expect(
        issuesFor('input/number', gated({ any: [premium, custom] }), 2)
      ).toEqual(failed)
    })

    test('a when any should not run the assertion when no condition holds', () => {
      const other: WhenRule = { field: 'kind', operator: 'eq', value: 'other' }

      expect(
        issuesFor('input/number', gated({ any: [premium, other] }), 2)
      ).toEqual([])
    })
  })
})

describe('cross-field rules when another field fails its own type', () => {
  // A value of the wrong type for one field: a list given text.
  const broken: List = {
    name: 'items',
    type: 'list',
    fields: [{ name: 'name', type: 'input/text' }],
  }
  const mode: Field = { name: 'mode', type: 'input/text' }

  const pathsOf = (fields: Fields, value: Record<string, unknown>) => {
    const result = buildFormSchema([{ fields }]).safeParse(value)
    return result.success ? [] : collectIssues(result.error).map((i) => i.path)
  }

  test('requiredWhen should still report its field', () => {
    const secret: Field = {
      name: 'secret',
      type: 'input/text',
      validation: {
        requiredWhen: { field: 'mode', value: 'locked', message: 'Need it' },
      },
    }

    expect(
      pathsOf([broken, mode, secret], { items: 'not-a-list', mode: 'locked' })
    ).toEqual(expect.arrayContaining(['items', 'secret']))
  })

  test('pattern should still report its field', () => {
    const code: Field = {
      name: 'code',
      type: 'input/text',
      validation: { pattern: { regex: '^[0-9]+$', message: 'Digits only' } },
    }

    expect(
      pathsOf([broken, code], { items: 'not-a-list', code: 'abc' })
    ).toEqual(expect.arrayContaining(['items', 'code']))
  })

  test('rules should still report their field', () => {
    const code: Field = {
      name: 'code',
      type: 'input/text',
      validation: {
        rules: [{ assert: 'min', value: 5, message: 'Too short' }],
      },
    }

    expect(
      pathsOf([broken, code], { items: 'not-a-list', code: 'ab' })
    ).toEqual(expect.arrayContaining(['items', 'code']))
  })

  test('custom should still report its field', () => {
    const confirm: Field = {
      name: 'confirm',
      type: 'input/text',
      validation: { custom: { field: 'mode', message: 'Does not match' } },
    }

    expect(
      pathsOf([broken, mode, confirm], {
        items: 'not-a-list',
        mode: 'a',
        confirm: 'b',
      })
    ).toEqual(expect.arrayContaining(['items', 'confirm']))
  })

  test('a wrong type inside a list row should not hide the form rules', () => {
    const rows: List = {
      name: 'items',
      type: 'list',
      fields: [{ name: 'age', type: 'input/number' }],
    }
    const secret: Field = {
      name: 'secret',
      type: 'input/text',
      validation: { requiredWhen: { field: 'mode', value: 'locked' } },
    }

    expect(
      pathsOf([rows, mode, secret], {
        items: [{ age: 'abc' }],
        mode: 'locked',
      })
    ).toEqual(expect.arrayContaining(['items.0.age', 'secret']))
  })

  test('a field that failed its own type should not repeat it with its rules', () => {
    const age: Field = {
      name: 'age',
      type: 'input/number',
      validation: { rules: [{ assert: 'min', value: 18, message: 'Adults' }] },
    }

    const result = buildFormSchema([{ fields: [age] }]).safeParse({
      age: 'abc',
    })

    expect(result.success).toBe(false)
    expect(collectIssues(result.error!).map((i) => i.path)).toEqual(['age'])
  })

  test('a custom and a declarative rule on one field should both report', () => {
    const confirm: Field = {
      name: 'confirm',
      type: 'input/text',
      validation: {
        custom: { field: 'mode', message: 'Does not match' },
        pattern: { regex: '^[0-9]+$', message: 'Digits only' },
      },
    }

    const result = buildFormSchema([{ fields: [mode, confirm] }]).safeParse({
      mode: '1',
      confirm: 'b',
    })

    expect(result.success).toBe(false)
    expect(collectIssues(result.error!)).toEqual([
      { path: 'confirm', message: 'Does not match' },
      { path: 'confirm', message: 'Digits only' },
    ])
  })

  test('a condition on a field that failed should read the value as it came', () => {
    const count: Field = { name: 'count', type: 'input/number' }
    const secret: Field = {
      name: 'secret',
      type: 'input/text',
      validation: { requiredWhen: { field: 'count', operator: 'exists' } },
    }

    expect(pathsOf([count, secret], { count: 'abc' })).toEqual([
      'count',
      'secret',
    ])
  })

  test('data that is not an object should report only its type', () => {
    const secret: Field = {
      name: 'secret',
      type: 'input/text',
      validation: { requiredWhen: { field: 'mode', value: 'locked' } },
    }

    const result = buildFormSchema([{ fields: [mode, secret] }]).safeParse(
      'nope'
    )

    expect(result.success).toBe(false)
    expect(result.error!.issues.map((issue) => issue.code)).toEqual([
      'invalid_type',
    ])
  })

  test('the submit of a rendered form should report both at once', () => {
    const age: Field = { name: 'age', type: 'input/number' }
    const secret: Field = {
      name: 'secret',
      type: 'input/text',
      validation: { requiredWhen: { field: 'mode', value: 'locked' } },
    }
    const fields = [mode, age, secret]
    const schemas = Object.fromEntries(
      fields.map((field) => [field.name, getSchema(field)])
    )

    const result = buildSchema(schemas, fields).safeParse({
      mode: 'locked',
      age: 'abc',
    })

    expect(result.success).toBe(false)
    expect(Object.keys(flatten(result.error!))).toEqual(
      expect.arrayContaining(['age', 'secret'])
    )
  })
})
