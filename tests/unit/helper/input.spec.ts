import { describe, expect, test, vi } from 'vitest'
import {
  buildCommon,
  prepareDefaultValue,
  getOptions,
  mergeOptionsProps,
  getInputValue,
  getPreselectedValue,
  isAnswered,
  resolveSource,
  prepareInputProps,
  prepareInputValue,
  dateFormatOf,
  holdValue,
} from '@/packages/luna-core/src/helper/input'
import type {
  CommonProps,
  Date as DateField,
  Field,
  Select,
} from '@/packages/luna-core/src/type'

describe('Input Helper', () => {
  test('should return defaultChecked for checkbox fields', () => {
    const field: Field = {
      name: 'subscribe',
      type: 'checkbox',
    }
    const value = true
    const result = prepareDefaultValue(field, value)
    expect(result).toEqual({ defaultChecked: true })
  })

  test('leaves a checkbox clear when its default is false', () => {
    // Regression: this asked `isValidValue`, which answers "is there a value",
    // and `false` is one. The server rendered a checked box for a declaration
    // that says the opposite, while the client rendered it clear.
    const field: Field = { name: 'subscribe', type: 'checkbox' }
    expect(prepareDefaultValue(field, false)).toEqual({ defaultChecked: false })
    expect(prepareDefaultValue(field, 0)).toEqual({ defaultChecked: false })
  })

  test('reads a checkbox default the same way on both render paths', () => {
    // The defect was never one wrong branch, it was the two disagreeing: the
    // same declaration rendered differently depending on which Form drew it.
    // Pinning them together is what stops that coming back.
    const field: Field = { name: 'subscribe', type: 'checkbox' }

    for (const value of [true, false, 0, 1, '', 'x', null, undefined]) {
      const server = prepareDefaultValue(field, value)
      const client = prepareInputValue(field, value)
      expect(server.defaultChecked, String(value)).toBe(client.checked)
    }
  })
  test('should return defaultValue for non-checkbox fields', () => {
    const field: Field = {
      name: 'username',
      type: 'input/text',
    }
    const value = 'johndoe'
    const result = prepareDefaultValue(field, value)
    expect(result).toEqual({ defaultValue: 'johndoe' })
  })

  test('should handle undefined values', () => {
    const field: Field = {
      name: 'username',
      type: 'input/text',
    }
    const result = prepareDefaultValue(field)
    expect(result).toEqual({ defaultValue: undefined })
  })

  test('should return defaultValue for radio fields', () => {
    const field: Field = {
      name: 'gender',
      type: 'radio',
    }
    const value = 'male'
    const result = prepareDefaultValue(field, value)
    expect(result).toEqual({ defaultValue: 'male' })
  })

  test('should return data as is if field is not a select', () => {
    const field: Field = { name: 'test', type: 'input/text' }
    const data = [{ id: 1, name: 'Option 1' }]
    const result = getOptions(field, data)
    expect(result).toEqual(data)
  })

  test('should return data as is if data is not an array', () => {
    const field: Field = { name: 'test', type: 'select' }
    const data = null
    const result = getOptions(field, data)
    expect(result).toBeNull()
  })

  test('should transform data if field is a select and data is an array', () => {
    const field: Field = { name: 'test', type: 'select' }
    const data = [
      { label: 'Option 1', value: '1' },
      { label: 'Option 2', value: '2' },
    ]

    const result = getOptions(field, data)
    expect(result).toEqual([
      { label: 'Option 1', value: '1' },
      { label: 'Option 2', value: '2' },
    ])
  })

  test('should use custom mapping from field.advanced.options', () => {
    const field: Select = {
      name: 'test',
      type: 'select',
      advanced: {
        options: { label: 'name', value: 'id' },
      },
    }
    const data = [
      { id: '1', name: 'John' },
      { id: '2', name: 'Doe' },
    ]

    const result = getOptions(field, data)
    expect(result).toEqual([
      { label: 'John', value: '1' },
      { label: 'Doe', value: '2' },
    ])
  })

  test('should return commonProps if field is not an options field', () => {
    const field: Field = { name: 'test', type: 'input/text' }
    const commonProps: CommonProps = { id: 'test' }
    const options = [{ label: 'Option 1', value: '1' }]
    const result = mergeOptionsProps(field, commonProps, options)
    expect(result).toEqual(commonProps)
  })

  test('should return commonProps if options is not an array', () => {
    const field: Field = { name: 'test', type: 'select' }
    const commonProps: CommonProps = { id: 'test' }
    const options = { url: '/api/options' }
    const result = mergeOptionsProps(field, commonProps, options)
    expect(result).toEqual(commonProps)
  })

  test('should merge options into commonProps if field is select and options is an array', () => {
    const field: Field = { name: 'test', type: 'select' }
    const commonProps: CommonProps = { id: 'test' }
    const options = [{ label: 'Option 1', value: '1' }]
    const result = mergeOptionsProps(field, commonProps, options)
    expect(result).toEqual({ ...commonProps, options })
  })

  test('should merge options into commonProps if field is radio and options is an array', () => {
    const field: Field = { name: 'test', type: 'radio' }
    const commonProps: CommonProps = { id: 'test' }
    const options = [{ label: 'Option 1', value: '1' }]
    const result = mergeOptionsProps(field, commonProps, options)
    expect(result).toEqual({ ...commonProps, options })
  })

  test('should return undefined if values are not provided', () => {
    const field: Field = { name: 'username', type: 'input/text' }
    const result = getInputValue(field)
    expect(result).toBeUndefined()
  })

  test('should return the value from the record using field name', () => {
    const field: Field = { name: 'username', type: 'input/text' }
    const values = { username: 'johndoe' }
    const result = getInputValue(field, values)
    expect(result).toBe('johndoe')
  })

  test('should return undefined if field name is not in values', () => {
    const field: Field = { name: 'email', type: 'input/text' }
    const values = { username: 'johndoe' }
    const result = getInputValue(field, values)
    expect(result).toBeUndefined()
  })

  test('should extract value from object if field value is an object', () => {
    const field: Field = { name: 'user', type: 'select' }
    const values = { user: { label: 'John', value: '1' } }
    const result = getInputValue(field, values)
    expect(result).toBe('1')
  })

  test('should extract specific entity from object if requested', () => {
    const field: Field = {
      name: 'user',
      type: 'select',
      advanced: { entity: 'label' },
    }
    const values = { user: { label: 'John', value: '1' } }
    const result = getInputValue(field, values)
    expect(result).toBe('John')
  })

  test('should return undefined if value is null', () => {
    const field: Field = { name: 'username', type: 'input/text' }
    const values = { username: null }
    const result = getInputValue(field, values)
    expect(result).toBeUndefined()
  })

  test('should return the default of a field that holds nothing yet', () => {
    const field: Field = {
      name: 'username',
      type: 'input/text',
      defaultValue: 'guest',
    }
    expect(getInputValue(field)).toBe('guest')
    expect(getInputValue(field, { email: 'a@b.co' })).toBe('guest')
    expect(getInputValue(field, { username: null })).toBe('guest')
  })

  test('should not return the default of a field left empty', () => {
    const field: Field = {
      name: 'username',
      type: 'input/text',
      defaultValue: 'guest',
    }
    expect(getInputValue(field, '')).toBe('')
    expect(getInputValue(field, { username: '' })).toBe('')
  })

  test('should return the default of a Yes/No left empty', () => {
    const field: Field = {
      name: 'active',
      type: 'select/active',
      defaultValue: 'true',
    }
    expect(getInputValue(field, '')).toBe('true')
    expect(getInputValue(field, 'false')).toBe('false')
  })

  test('should take an empty text for an answer, and no value for none', () => {
    const field: Field = { name: 'nickname', type: 'input/text' }
    for (const value of ['', 'Ana', 0, false, []]) {
      expect(isAnswered(field, value), JSON.stringify(value)).toBe(true)
    }
    expect(isAnswered(field, null)).toBe(false)
    expect(isAnswered(field, undefined)).toBe(false)
  })

  test('should take an empty text for no answer where there is only a yes and a no', () => {
    for (const type of ['checkbox', 'checkbox/switch', 'select/active']) {
      const field = { name: 'active', type } as Field
      expect(isAnswered(field, ''), type).toBe(false)
      expect(isAnswered(field, false), type).toBe(true)
    }
    expect(isAnswered(undefined, '')).toBe(true)
  })

  test('should return the original value if not required', () => {
    const field: Field = { name: 'test', type: 'select', required: false }
    const result = getPreselectedValue(field, {}, undefined)
    expect(result).toBeUndefined()
  })

  test('should return the original value if already has value', () => {
    const field: Field = { name: 'test', type: 'select', required: true }
    const result = getPreselectedValue(field, {}, 'already-selected')
    expect(result).toBe('already-selected')
  })

  test('should return the only option if required and no value', () => {
    const field: Field = { name: 'test', type: 'select', required: true }
    const commonProps = { options: ['only-one'] } as CommonProps

    const result = getPreselectedValue(field, commonProps, undefined)
    expect(result).toBe('only-one')
  })

  test('should NOT return the option if there are multiple options', () => {
    const field: Field = { name: 'test', type: 'select', required: true }
    const commonProps = { options: ['one', 'two'] } as CommonProps

    const result = getPreselectedValue(field, commonProps, undefined)
    expect(result).toBeUndefined()
  })

  test('should NOT return the option if preselected is false', () => {
    const field: Select = {
      name: 'test',
      type: 'select',
      required: true,
      advanced: { preselected: false },
    }

    const commonProps = { options: ['only-one'] } as CommonProps
    const result = getPreselectedValue(field, commonProps, undefined)
    expect(result).toBeUndefined()
  })

  test('should return original value if not a select field', () => {
    const field: Field = { name: 'test', type: 'input/text', required: true }
    const commonProps = { options: ['only-one'] } as CommonProps
    const result = getPreselectedValue(field, commonProps, undefined)
    expect(result).toBeUndefined()
  })

  test('should return field source if available via buildSource', () => {
    const field: Select = {
      name: 'test',
      type: 'select',
      source: [{ label: 'Source', value: '1' }],
    }
    const result = resolveSource(field)
    expect(result).toEqual(field.source)
  })

  test('should return current value if select is disabled (via buildOptions)', () => {
    const field: Field = {
      name: 'gender',
      type: 'select',
      disabled: true,
    }
    // The field's own value, as the client holds it (audit BUG-03).
    const value = { label: 'Male', value: 'male' }
    const result = resolveSource(field, value)
    expect(result).toEqual([value])
  })

  test('should return undefined if no source or options available', () => {
    const field: Field = { name: 'test', type: 'input/text' }
    const result = resolveSource(field)
    expect(result).toBeUndefined()
  })

  test('should return correct props for a text input', () => {
    const field: Field = { name: 'name', type: 'input/text' }
    const commonProps = { id: 'name-id' }
    const values = { name: 'John' }
    const result = prepareInputProps(field, commonProps, { value: values })

    expect(result).toEqual({
      commonPropsWithOptions: commonProps,
      defaultValue: 'John',
    })
  })

  test('should handle select with data array and preselection', () => {
    const field: Field = { name: 'country', type: 'select', required: true }
    const commonProps = { id: 'country-id' }
    const data = [{ label: 'USA', value: 'us' }]
    const result = prepareInputProps(field, commonProps, { data })

    expect(result).toEqual({
      commonPropsWithOptions: {
        ...commonProps,
        options: [{ label: 'USA', value: 'us' }],
      },
      defaultValue: { label: 'USA', value: 'us' },
    })
  })

  test('should handle data source objects', () => {
    const field: Field = { name: 'country', type: 'select' }
    const commonProps = { id: 'country-id' }
    const data = { url: '/api/countries' }
    const result = prepareInputProps(field, commonProps, { data })

    expect(result).toEqual({
      commonPropsWithOptions: commonProps,
      defaultValue: undefined,
    })
  })

  describe('option translation', () => {
    const translations = {
      fruit_apple: 'Manzana',
      fruit_banana: 'Plátano',
    }

    test('should translate labels when the source is a literal array', () => {
      const field: Select = {
        name: 'fruit',
        type: 'select',
        source: [
          { label: 'fruit_apple', value: 'apple' },
          { label: 'fruit_banana', value: 'banana' },
        ],
      }

      expect(
        getOptions(field, field.source as unknown[], translations)
      ).toEqual([
        { label: 'Manzana', value: 'apple' },
        { label: 'Plátano', value: 'banana' },
      ])
    })

    test('should not translate labels fetched from a remote source', () => {
      const field: Select = {
        name: 'fruit',
        type: 'select',
        source: { url: '/api/fruits' },
      }
      const data = [{ label: 'fruit_apple', value: 'apple' }]

      expect(getOptions(field, data, translations)).toEqual([
        { label: 'fruit_apple', value: 'apple' },
      ])
    })

    test('should not translate built-in selector options', () => {
      const field: Field = { name: 'active', type: 'select/active' }
      const data = [{ label: 'Yes', value: 'true' }]

      expect(getOptions(field, data, { Yes: 'Sí' })).toEqual([
        { label: 'Yes', value: 'true' },
      ])
    })

    test('should translate the label resolved through advanced.options', () => {
      const field: Select = {
        name: 'fruit',
        type: 'select',
        advanced: { options: { label: 'name', value: 'id' } },
        source: [{ id: 'apple', name: 'fruit_apple' }],
      }

      expect(
        getOptions(field, field.source as unknown[], translations)
      ).toEqual([{ label: 'Manzana', value: 'apple' }])
    })

    test('should keep the submitted value untranslated', () => {
      const field: Select = {
        name: 'fruit',
        type: 'select',
        required: true,
        source: [{ label: 'fruit_apple', value: 'apple' }],
      }

      const result = prepareInputProps(
        field,
        { id: 'fruit-id' },
        { data: field.source as unknown[], translations }
      )

      expect(result.commonPropsWithOptions).toEqual({
        id: 'fruit-id',
        options: [{ label: 'Manzana', value: 'apple' }],
      })
      expect(result.defaultValue).toEqual({ label: 'Manzana', value: 'apple' })
    })

    test('should leave options untouched without translations', () => {
      const field: Select = {
        name: 'fruit',
        type: 'select',
        source: [{ label: 'fruit_apple', value: 'apple' }],
      }

      expect(getOptions(field, field.source as unknown[])).toEqual([
        { label: 'fruit_apple', value: 'apple' },
      ])
    })
  })

  describe('built-in select/active options', () => {
    const field: Field = { name: 'active', type: 'select/active' }

    test('should translate the built-in labels', () => {
      const localization = { lang: 'es', translations: { Yes: 'Sí', No: 'No' } }

      expect(buildCommon(field, false, localization)).toEqual(
        expect.objectContaining({
          options: [
            { value: 'true', label: 'Sí' },
            { value: 'false', label: 'No' },
          ],
        })
      )
    })

    test('should keep the English labels without a dictionary', () => {
      expect(buildCommon(field)).toEqual(
        expect.objectContaining({
          options: [
            { value: 'true', label: 'Yes' },
            { value: 'false', label: 'No' },
          ],
        })
      )
    })

    test('should keep the English labels when the keys are missing', () => {
      const localization = { lang: 'es', translations: { other_key: 'Otro' } }

      expect(buildCommon(field, false, localization)).toEqual(
        expect.objectContaining({
          options: [
            { value: 'true', label: 'Yes' },
            { value: 'false', label: 'No' },
          ],
        })
      )
    })

    test('should never translate the submitted value', () => {
      const result = buildCommon(field, false, {
        lang: 'es',
        translations: { Yes: 'Sí', true: 'verdadero' },
      }) as { options: Array<{ value: string }> }

      expect(result.options[0].value).toBe('true')
    })

    test('should leave locale-driven selectors out of the dictionary', () => {
      const month: Field = { name: 'month', type: 'select/month' }

      const result = buildCommon(month, false, {
        lang: 'en',
        translations: { January: 'DICCIONARIO' },
      }) as { options: Array<{ label: string }> }

      expect(result.options[0].label).toBe('January')
    })
  })

  // `advanced.step` is rendered on the input, so its arrows move by the same
  // step the validation accepts. A number that declares none keeps the
  // browser's default of 1, and so does one whose step is not a number above 0.
  describe('number step', () => {
    test('should render the step a number declares', () => {
      const field = {
        name: 'price',
        type: 'input/number',
        advanced: { step: 0.01, length: { min: 0 } },
      } as Field

      expect(buildCommon(field)).toEqual(
        expect.objectContaining({ min: 0, step: 0.01 })
      )
    })

    test('should render no step for a number that declares none', () => {
      const field: Field = { name: 'boxes', type: 'input/number' }

      expect(buildCommon(field)).not.toHaveProperty('step')
    })

    test.each([0, -0.5, 'any'])(
      'should render no step for a step of %j',
      (step) => {
        const field = {
          name: 'price',
          type: 'input/number',
          advanced: { step },
        } as Field

        expect(buildCommon(field)).not.toHaveProperty('step')
      }
    )
  })

  // The bounds a field renders are read by the same helper as the ones its
  // schema checks: a bound that is no number never reaches the DOM, where a
  // `minLength="2026-10-05"` would mean nothing to the browser. The schema
  // holds the field back instead.
  describe('length bounds that are no number', () => {
    test.each([
      ['input/text', 'minLength', 'maxLength'],
      ['textarea', 'minLength', 'maxLength'],
      ['input/number', 'min', 'max'],
    ])('should render only the bound a %s can read', (type, min, max) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const field = {
          name: 'value',
          type,
          advanced: { length: { min: '2026-10-05', max: 10 } },
        } as unknown as Field

        const props = buildCommon(field)

        expect(props).not.toHaveProperty(min)
        expect(props).toHaveProperty(max, 10)
      } finally {
        warn.mockRestore()
      }
    })

    test('should render no bound from a $ref nothing resolved', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const field = {
          name: 'note',
          type: 'input/text',
          advanced: { length: { $ref: '#/context/note' } },
        } as unknown as Field

        const props = buildCommon(field)

        expect(props).not.toHaveProperty('minLength')
        expect(props).not.toHaveProperty('maxLength')
      } finally {
        warn.mockRestore()
      }
    })
  })
})

// A date travels as `yyyy-MM-dd` between the form and its component, on the
// server and in the browser alike, and its format travels apart as an
// attribute the component reads to show it.
describe('date fields', () => {
  const field: DateField = {
    name: 'check_in',
    type: 'input/date',
    advanced: { format: 'dd/MM/yyyy' },
  }

  test('should put the format on the props both render paths build', () => {
    expect(buildCommon(field)).toMatchObject({
      'data-format': 'dd/MM/yyyy',
      type: 'date',
    })
  })

  // `lang` is a standard attribute: a native input takes it as it comes, and a
  // calendar reads it for its month and weekday names.
  test('should put the language of the form on the props', () => {
    expect(buildCommon(field, false, { lang: 'es-CO' })).toMatchObject({
      lang: 'es-CO',
    })
    expect(buildCommon(field)).not.toHaveProperty('lang')
  })

  test('should put the default format on a date that declares none', () => {
    expect(buildCommon({ name: 'd', type: 'input/date' })).toMatchObject({
      'data-format': 'MMMM d, yyyy',
    })
  })

  // The component is told the format the schema reads with, so what it shows
  // and what the form accepts cannot disagree.
  test('should put the default format on a date whose format is unknown', () => {
    const unknown = JSON.parse(
      '{"name":"d","type":"input/date","advanced":{"format":"DD/MM/YYYY"}}'
    ) as DateField
    expect(buildCommon(unknown)).toMatchObject({
      'data-format': 'MMMM d, yyyy',
    })
  })

  // A list of days goes on as one attribute, which any element accepts: an
  // array in a prop a native input does not know would reach the DOM as text.
  test('should put the reserved days on the props, sorted and once each', () => {
    const reserving: DateField = {
      ...field,
      advanced: {
        ...field.advanced,
        reserved: ['2026-12-25', '2026-12-24', '2026-12-25'],
      },
    }

    expect(buildCommon(reserving)).toMatchObject({
      'data-reserved': '2026-12-24,2026-12-25',
    })
  })

  // A new declaration is read again, even over the same array: that is how a
  // list the host added to arrives once `context` is handed over anew.
  test('should read the reserved days again for each new declaration', () => {
    const booked = ['2026-12-24']
    const declare = (): DateField => ({
      name: 'night',
      type: 'input/date',
      advanced: { reserved: booked },
    })

    const first = buildCommon(declare())
    booked.push('2026-12-25')
    const second = buildCommon(declare())

    expect(first).toMatchObject({ 'data-reserved': '2026-12-24' })
    expect(second).toMatchObject({ 'data-reserved': '2026-12-24,2026-12-25' })
  })

  test('should put no reserved days on the props when none is a day', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const entries = buildCommon(
        JSON.parse(
          '{"name":"d","type":"input/date","advanced":{"reserved":["24/12/2026",{"$ref":"#/context/eve"}]}}'
        ) as DateField
      )
      const unresolved = buildCommon(
        JSON.parse(
          '{"name":"d","type":"input/date","advanced":{"reserved":{"$ref":"#/context/booked"}}}'
        ) as DateField
      )

      expect(entries).not.toHaveProperty('data-reserved')
      expect(unresolved).not.toHaveProperty('data-reserved')
      expect(warn).toHaveBeenCalledTimes(3)
    } finally {
      warn.mockRestore()
    }
  })

  test('should put the range mode on the props, and only for a range', () => {
    const range: DateField = { ...field, advanced: { mode: 'range' } }

    expect(buildCommon(range)).toMatchObject({ 'data-mode': 'range' })
    expect(buildCommon(field)).not.toHaveProperty('data-mode')
  })

  test('should put the bounds on the props both render paths build', () => {
    const bounded: DateField = {
      ...field,
      advanced: {
        ...field.advanced,
        length: { min: '2026-10-05', max: '2026-10-20' },
      },
    }

    expect(buildCommon(bounded)).toMatchObject({
      max: '2026-10-20',
      min: '2026-10-05',
    })
  })

  // What a native `<input type="date">` would ignore is not put on it at all,
  // so the component and the schema read the same bounds.
  // And it is named where the props are built, which a server render does
  // without ever building a schema.
  test('should leave out a bound that is no yyyy-MM-dd day and name it', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const props = buildCommon(
        JSON.parse(
          '{"name":"d","type":"input/date","advanced":{"length":{"min":"05/10/2026","max":{"$ref":"#/context/end"}}}}'
        ) as DateField
      )

      expect(props).not.toHaveProperty('min')
      expect(props).not.toHaveProperty('max')
      expect(warn).toHaveBeenCalledTimes(2)
    } finally {
      warn.mockRestore()
    }
  })

  test('should put the format on a time field beside its step', () => {
    expect(buildCommon({ name: 't', type: 'input/time' })).toMatchObject({
      'data-format': 'HH:mm',
      step: '60',
    })
  })

  test('should hand the component a host value in yyyy-MM-dd as it is', () => {
    const { defaultValue } = prepareInputProps(field, buildCommon(field), {
      data: null,
      value: { check_in: '2024-06-15' },
    })

    expect(defaultValue).toBe('2024-06-15')
    expect(prepareInputValue(field, defaultValue)).toEqual({
      value: '2024-06-15',
    })
  })

  test('should read a host value still in the display format', () => {
    const { defaultValue } = prepareInputProps(field, buildCommon(field), {
      data: null,
      value: { check_in: '15/06/2024' },
    })

    expect(defaultValue).toBe('2024-06-15')
  })

  test('should hand on text that is no day as it is', () => {
    const { defaultValue } = prepareInputProps(field, buildCommon(field), {
      data: null,
      value: { check_in: 'next tuesday' },
    })

    expect(defaultValue).toBe('next tuesday')
  })

  test('should give the format of a date and nothing else', () => {
    expect(dateFormatOf(field)).toBe('dd/MM/yyyy')
    expect(dateFormatOf({ name: 'n', type: 'input/text' })).toBe(undefined)
    expect(dateFormatOf(undefined)).toBe(undefined)
  })
})

// A range holds `[from, to]`, each end the way a single day is held.
describe('holdValue of a range', () => {
  const range: DateField = {
    name: 'stay',
    type: 'input/date',
    advanced: { format: 'dd/MM/yyyy', mode: 'range' },
  }

  test('should hold each end as yyyy-MM-dd in either shape it arrives in', () => {
    expect(holdValue(range, ['15/06/2024', '2024-06-20'])).toEqual([
      '2024-06-15',
      '2024-06-20',
    ])
  })

  test('should hold half a range and text that is no day as they came', () => {
    expect(holdValue(range, ['15/06/2024', ''])).toEqual(['2024-06-15', ''])
    expect(holdValue(range, ['next tuesday', ''])).toEqual(['next tuesday', ''])
  })

  // One text alone, as a host may hand over, is the first end.
  test('should read a lone day as the first end', () => {
    expect(holdValue(range, '15/06/2024')).toEqual(['2024-06-15', ''])
  })

  test('should leave nothing as nothing', () => {
    expect(holdValue(range, undefined)).toBe(undefined)
    expect(holdValue(range, null)).toBe(null)
  })

  // The schema says what is wrong with a value that is no range; holding it
  // would turn it into a blank range first.
  test('should leave a value that is no range as it came', () => {
    const numbers = [20261003, 20261006]
    const object = { from: '2026-10-03', to: '2026-10-06' }

    expect(holdValue(range, numbers)).toBe(numbers)
    expect(holdValue(range, object)).toBe(object)
  })

  // The field hands its value to the component on every render: a pair held
  // already comes back as the same array.
  test('should hand back a pair already held as the same array', () => {
    const pair = ['2026-10-03', '2026-10-06']
    expect(holdValue(range, pair)).toBe(pair)
  })
})

// Every way a value reaches a date field -- the host, a default, typing, a
// change event, a list row -- goes through here, so a field holds one shape
// whoever wrote it.
describe('holdValue', () => {
  const field: DateField = {
    name: 'check_in',
    type: 'input/date',
    advanced: { format: 'dd/MM/yyyy' },
  }

  test('should hold a day as yyyy-MM-dd in either shape it arrives in', () => {
    expect(holdValue(field, '2024-06-15')).toBe('2024-06-15')
    expect(holdValue(field, '15/06/2024')).toBe('2024-06-15')
  })

  test('should keep text that is no day, so the schema can judge it', () => {
    expect(holdValue(field, 'next tuesday')).toBe('next tuesday')
    expect(holdValue(field, '')).toBe('')
  })

  test('should keep a year being typed as text rather than read a day in it', () => {
    expect(holdValue(field, '15/06/2')).toBe('15/06/2')
  })

  test('should leave a value that is not text untouched', () => {
    expect(holdValue(field, null)).toBe(null)
    expect(holdValue(field, ['2024-06-15'])).toEqual(['2024-06-15'])
  })

  test('should leave the value of a field that is not a date untouched', () => {
    expect(holdValue({ name: 'n', type: 'input/text' }, '15/06/2024')).toBe(
      '15/06/2024'
    )
  })
})

// A year select offers the years its definition gives it and no others. The
// library keeps no clock, so "this year" is the host's to say, through
// `context`, the way it says what today is to a date field.
describe('year select', () => {
  const yearsOf = (field: Field) =>
    (buildCommon(field) as { options: Array<{ value: string }> }).options.map(
      (option) => option.value
    )

  const declare = (length: object): Field =>
    JSON.parse(
      JSON.stringify({
        name: 'expiry',
        type: 'select/year',
        advanced: { length },
      })
    ) as Field

  test('should offer the years between its bounds, both included', () => {
    expect(yearsOf(declare({ min: 2026, max: 2029 }))).toEqual([
      '2026',
      '2027',
      '2028',
      '2029',
    ])
  })

  // What `prepare` hands the field once a `$ref` into context is resolved.
  test('should offer the same years whatever day it is', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date('2031-01-15T12:00:00Z'))
      expect(yearsOf(declare({ min: 2026, max: 2027 }))).toEqual([
        '2026',
        '2027',
      ])
    } finally {
      vi.useRealTimers()
    }
  })

  // Named once for each bound that is wrong, the way a date field's are.
  test.each([
    ['no bounds', {}, 1],
    ['no maximum', { min: 2026 }, 1],
    ['no minimum', { max: 2030 }, 1],
    ['the old relative years', { min: 'current', max: 'current+5' }, 2],
    ['years written as text', { min: '2026', max: '2030' }, 2],
    ['a year that is not whole', { min: 2026.5, max: 2030 }, 1],
    [
      'a bound nothing resolved',
      { min: { $ref: '#/context/years.now' }, max: 2030 },
      1,
    ],
    ['bounds nothing resolved', { $ref: '#/context/years' }, 1],
    ['a minimum after the maximum', { min: 2030, max: 2026 }, 1],
  ])('should offer no year with %s, and name it', (_, length, named) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(yearsOf(declare(length))).toEqual([])
      expect(warn).toHaveBeenCalledTimes(named)
    } finally {
      warn.mockRestore()
    }
  })

  test.each(['oops', 0])(
    'should offer no year when advanced is %j, and name it',
    (advanced) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const field = { name: 'expiry', type: 'select/year', advanced } as Field

        expect(yearsOf(field)).toEqual([])
        expect(warn).toHaveBeenCalledTimes(1)
      } finally {
        warn.mockRestore()
      }
    }
  )

  test('should offer no year to a field that declares nothing, and name it', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(yearsOf({ name: 'expiry', type: 'select/year' })).toEqual([])
      expect(warn).toHaveBeenCalledTimes(1)
    } finally {
      warn.mockRestore()
    }
  })

  // The form reads the bounds on every render: the same declaration is named
  // once.
  test('should name a declaration once however often it is read', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const field = declare({ min: 'current', max: 2030 })
      yearsOf(field)
      yearsOf(field)
      expect(warn).toHaveBeenCalledTimes(1)
    } finally {
      warn.mockRestore()
    }
  })
})

// The zone a timezone select suggests is the host's to know -- a profile, a
// cookie, a header -- and arrives through `advanced.suggested`, so the server
// render and the browser suggest the same one.
describe('timezone select', () => {
  const declare = (advanced?: object): Field =>
    JSON.parse(
      JSON.stringify({ name: 'zone', type: 'select/timezone', advanced })
    ) as Field

  const groupsOf = (field: Field, now?: string) =>
    (
      buildCommon(field, false, undefined, now) as {
        options: Array<{
          label: string
          items: Array<{ label: string; value: string }>
        }>
      }
    ).options

  test('should suggest the zone the definition gives it', () => {
    const [suggested] = groupsOf(
      declare({ suggested: 'America/Bogota' }),
      '2026-01-15T12:00:00Z'
    )

    expect(suggested).toEqual({
      label: 'Suggested',
      items: [
        { value: 'America/Bogota', label: 'Bogota - Colombia (UTC-05:00)' },
      ],
    })
  })

  // What a field submits is the name the list carries, so a zone written in
  // another case or by an older name is suggested as the list names it, once.
  test.each([
    ['america/bogota', 'America/Bogota'],
    ['US/Eastern', 'America/New_York'],
  ])('should suggest %s as %s, and only there', (given, canonical) => {
    const groups = groupsOf(declare({ suggested: given }))
    const values = groups.flatMap((group) =>
      group.items.map((item) => item.value)
    )

    expect(groups[0].items).toEqual([
      expect.objectContaining({ value: canonical }),
    ])
    expect(values.filter((value) => value === canonical)).toHaveLength(1)
  })

  test('should suggest no zone when the definition gives none', () => {
    expect(groupsOf(declare())[0].label).not.toBe('Suggested')
  })

  test.each([
    ['no time zone', { suggested: 'Mars/Olympus' }],
    ['an offset, which is no zone name', { suggested: '+05:00' }],
    ['no text', { suggested: 5 }],
    ['a reference nothing resolved', { suggested: { $ref: '#/context/zone' } }],
  ])('should suggest no zone for %s, and name it once', (_, advanced) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const field = declare(advanced)

      expect(groupsOf(field)[0].label).not.toBe('Suggested')
      groupsOf(field)
      expect(warn).toHaveBeenCalledTimes(1)
    } finally {
      warn.mockRestore()
    }
  })
})
