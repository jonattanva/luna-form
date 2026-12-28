import { createInput } from './input-create'
import { deepEqual } from 'fast-equals'
import { getEntity, isOptions, isSelect, isValidValue } from '@luna-form/core'
import { toChangeValue } from './input-strategies'
import { useDataSource } from '../hook/use-data-source'
import type { Field, Value } from '@luna-form/core'

// Radix (and similar components) re-emit onChange("") when a select trigger
// remounts (e.g. a collapsible list item toggling its React `Activity`). An
// empty string is never a real selection for a select field, so skip it to
// avoid wiping an already-selected value.
//
// Deliberately `select` only, and deliberately the empty *string* only. A
// `chips` field emits `[]` for "nothing is selected any more", which is the
// user unpicking the last chip and has to travel: it is what re-hides a target
// a `when` had revealed. Reading an empty array as this same remount noise
// would make deselection the one change a chips field cannot report.
export function isEmptySelectChange(field: Field, inputValue: Value): boolean {
  return isSelect(field) && inputValue === ''
}

export const InputSelectable = createInput({
  useSource: useDataSource,

  getValue: (event) => event.target.value,

  shouldSkipChange: ({
    field,
    shouldSkipOnChange,
    hasClickable,
    inputValue,
    isTakingValue,
    valueRef,
  }) => {
    if (isEmptySelectChange(field, inputValue)) {
      return true
    }
    if (hasClickable) {
      return false
    }

    // The empty *scalar* a control answers a value with as it takes it in; after
    // that, it is somebody clearing the field. An array is always truthy and
    // falls to `deepEqual`, which is the right test for it anyway: an emptied
    // chips field is only an echo when what it held was already empty, and
    // `deepEqual([], [])` says so.
    const isAnswer = !inputValue && isTakingValue()
    const isEcho =
      shouldSkipOnChange() && deepEqual(inputValue, valueRef.current)
    return isAnswer || isEcho
  },

  dispatchChange: ({ data, entity, inputValue, run }) => {
    run(getEntity(inputValue, data, entity))
  },

  // What the mount-time replay hands to the change events: see
  // `toChangeValue`. A scalar is keyed as text, so a numeric option value is
  // found by "1", not by 1.
  buildInitialSelected: (defaultValue, data, entity) =>
    getEntity(toChangeValue(defaultValue), data, entity),

  isInitialReady: (field, defaultValue, data) =>
    (!waitsForSource(field) || (!!data && data.length > 0)) &&
    isValidValue(defaultValue),
})

// Whether the mount-time replay has options to wait for: only a field that
// declares a `source` gets them in `data`. A built-in selector
// (`select/active`, `select/month`...) carries its own and never receives any,
// so waiting on it held its change events forever, and a saved choice came
// back without what it reveals.
function waitsForSource(field: Field): boolean {
  return isOptions(field) && field.source !== undefined
}
