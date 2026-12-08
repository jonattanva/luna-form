import { isString } from './is-type'
import {
  CHECKBOX,
  CHIPS,
  CHIPS_DAYS,
  CHIPS_MONTHS,
  COLUMN,
  INPUT,
  INPUT_DATE,
  INPUT_EMAIL,
  INPUT_NUMBER,
  INPUT_PASSWORD,
  INPUT_TIME,
  LIST,
  RADIO,
  SELECT,
  SELECT_ACTIVE,
  SELECT_DAY,
  SELECT_MONTH,
  SELECT_TIMEZONE,
  SELECT_YEAR,
  TEXTAREA,
  TYPE_EMAIL,
  TYPE_NUMBER,
  TYPE_PASSWORD,
  TYPE_TEL,
  TYPE_TEXT,
} from './constant'
import type {
  Chips,
  Column,
  Date as DateField,
  Field,
  Fields,
  Input,
  List,
  Nullable,
  Select,
  Time,
} from '../type'

export const isSelectActive = (field: Field): boolean =>
  createTypeChecker(SELECT_ACTIVE)(field)

export const isSelectDay = (field: Field): boolean =>
  createTypeChecker(SELECT_DAY)(field)

export const isSelectMonth = (field: Field): boolean =>
  createTypeChecker(SELECT_MONTH)(field)

export const isSelectYear = (field: Field): boolean =>
  createTypeChecker(SELECT_YEAR)(field)

export const isSelectTimezone = (field: Field): boolean =>
  createTypeChecker(SELECT_TIMEZONE)(field)

export const isChipsDays = (field: Field): boolean =>
  createTypeChecker(CHIPS_DAYS)(field)

export const isChipsMonths = (field: Field): boolean =>
  createTypeChecker(CHIPS_MONTHS)(field)

export const isDate = createTypeChecker<DateField>(INPUT_DATE)
export const isTime = createTypeChecker<Time>(INPUT_TIME)

// A date that holds two days, `[from, to]`, rather than one.
export function isDateRange(field: Field): boolean {
  return isDate(field) && field.advanced?.mode === 'range'
}

export const isCheckbox = createTypeChecker<Input>(CHECKBOX)
export const isChips = createTypeChecker<Chips>(CHIPS)
export const isRadio = createTypeChecker<Select>(RADIO)

export const isInput = createTypeChecker<Input>(INPUT)
export const isSelect = createTypeChecker<Select>(SELECT)
export const isTextArea = createTypeChecker<Input>(TEXTAREA)

export const isText = createTypeChecker<Input>(
  TYPE_TEXT,
  TYPE_EMAIL,
  TYPE_PASSWORD,
  TYPE_TEL
)

export const isEmail = createTypeChecker<Input>(INPUT_EMAIL, TYPE_EMAIL)
export const isNumber = createTypeChecker<Input>(INPUT_NUMBER, TYPE_NUMBER)
export const isPassword = createTypeChecker<Input>(
  INPUT_PASSWORD,
  TYPE_PASSWORD
)

export function isClickable(field: Field): boolean {
  return isRadio(field) || isCheckbox(field)
}

export function isList(slot: Field | Column | List): slot is List {
  return slot.type === LIST
}

export function isColumn(slot: Field | Column | List): slot is Column {
  return slot.type === COLUMN
}

export function isField(slot: Field | Column | List): slot is Field {
  return slot.type !== COLUMN && slot.type !== LIST
}

export function isOptions(field: Field): field is Select {
  return isSelect(field) || isRadio(field) || isChips(field)
}

export function isTextable(field: Field): boolean {
  return isInput(field) || isTextArea(field)
}

/**
 * Whether hiding this slot leaves its value behind instead of taking it.
 *
 * Four places ask the question -- the two clears, the list that hands the
 * answer to its leaves, and the registry a list publishes itself into -- and
 * they used to ask it by reaching for the key themselves. One of them reaching
 * a level too high is a `false` that typechecks and quietly drops the user's
 * data, so the reach lives here once instead.
 *
 * `Field | List` and not `Column`: those are the two the runtime reads it off,
 * and a signature wider than the implementation is a promise nothing keeps.
 */
export function keepsValue(slot: Field | List): boolean {
  return slot.advanced?.keepValue === true
}

/**
 * Whether anything a container lays out keeps its value through a hide: a
 * field or a list of its own, or one in a column. A container that answers
 * yes is put away when it is hidden rather than dropped, so what it holds
 * keeps its state as well as its value.
 *
 * A list's rows are not walked: a list that does not keep its values drops its
 * rows when it is hidden, and a leaf that kept its own would come back into a
 * row that is no longer there.
 */
export function keepsAnyValue(fields: Fields): boolean {
  return fields.some((slot) =>
    isColumn(slot) ? keepsAnyValue(slot.fields) : keepsValue(slot)
  )
}

export function isValidValue<T>(value?: Nullable<T>): boolean {
  return value !== undefined && value !== null && value !== ''
}

function createTypeChecker<T extends Field>(
  ...types: string[]
): (field: Field) => field is T {
  return (field): field is T => {
    const inputType = isString(field.type) ? field.type : undefined
    if (!inputType) {
      return false
    }

    return types.some((type) => {
      return inputType === type || inputType?.startsWith(`${type}/`)
    })
  }
}
