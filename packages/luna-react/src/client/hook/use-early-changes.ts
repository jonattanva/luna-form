import { deepEqual } from 'fast-equals'
import { FieldHandlesContext } from './use-apply'
import { isCheckbox, isChips, type Field, type Value } from '@luna-form/core'
import {
  use,
  useEffect,
  useLayoutEffect,
  useReducer,
  type RefObject,
} from 'react'
import { useStore } from 'jotai'
import { useWhileHydrating } from './use-while-hydrating'
import { valueAtom } from '../lib/value-store'

/**
 * Keeps what somebody does in a form's controls as the form opens.
 *
 * Called by the form, whose effects run after its fields'.
 */
export function useEarlyChanges(
  formRef: RefObject<HTMLFormElement | null>,
  getField: (name: string) => Field | undefined
) {
  // Drawn again from a layout effect, React runs every effect at once, and the
  // fields hear their store from the moment they are on screen. Left to run
  // later, a key pressed in between reached the store with nobody listening,
  // and React put the control back as it was.
  const [, drawAgain] = useReducer((draws: number) => draws + 1, 0)
  useLayoutEffect(() => drawAgain(), [])

  const getHandles = use(FieldHandlesContext)
  const store = useStore()

  // A form a server drew was on screen before its code, so it can have been
  // written in by now, and nobody told the fields: the text stayed on screen
  // while the form held nothing, and was gone the next time its field was
  // drawn. What each control was left with goes in as the change it is.
  const isHydrating = useWhileHydrating(() => true)
  useEffect(() => {
    const form = formRef.current
    if (!isHydrating || !form) {
      return
    }

    const drawn = new FormData(asDrawn(form))
    const left = new FormData(form)
    // By the field's own name in a list too: its rows have just opened, each at
    // the position it is named after.
    for (const [name, { change }] of getHandles()) {
      const field = getField(name)
      if (!field) {
        continue
      }

      const value = readEntries(field, left.getAll(name))
      const isChanged = !deepEqual(
        value,
        readEntries(field, drawn.getAll(name))
      )
      // In development React runs this twice, and the field has it already.
      const isHeld = deepEqual(value, store.get(valueAtom)[name])
      if (isChanged && !isHeld) {
        change({ target: { value } })
      }
    }
  }, [formRef, getField, getHandles, isHydrating, store])
}

// The form as its HTML draws it, with nothing done in it. The browser is asked,
// because it does not always show what the HTML says: a box of one line drops
// the line breaks, and a select with nothing chosen shows its first option.
function asDrawn(form: HTMLFormElement): HTMLFormElement {
  const copy = form.cloneNode(true) as HTMLFormElement
  // Not `copy.reset()`, which is the control of a field named `reset`.
  HTMLFormElement.prototype.reset.call(copy)
  return copy
}

// What the form sends for a field, as the field's control reports it.
function readEntries(field: Field, entries: FormDataEntryValue[]): Value {
  if (isCheckbox(field)) {
    return entries.length > 0
  }
  const values = entries.map(String)
  return isChips(field) ? values : (values[0] ?? '')
}
