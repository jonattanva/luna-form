import { deepEqual } from 'fast-equals'
import { FieldHandlesContext } from './use-apply'
import { isCheckbox, isChips, type Field, type Value } from '@luna-form/core'
import { use, useEffect, type RefObject } from 'react'
import { useStore } from 'jotai'
import { useWhileHydrating } from './use-while-hydrating'
import { valueAtom } from '../lib/value-store'
import type { useSchema } from './use-schema'

/**
 * Takes in what somebody did in a form a server drew before its code arrived.
 *
 * The form was on screen by then, and nobody told its fields: the text stayed
 * there while the form held nothing, and was gone the next time its field was
 * drawn. What each control was left with goes in as the change it is.
 *
 * Called by the form, whose effects run after its fields'.
 */
export function useEarlyChanges(
  formRef: RefObject<HTMLFormElement | null>,
  getSchema: ReturnType<typeof useSchema>[0]
) {
  const getHandles = use(FieldHandlesContext)
  const isHydrating = useWhileHydrating(() => true)
  const store = useStore()

  useEffect(() => {
    if (isHydrating && formRef.current) {
      const left = new FormData(formRef.current)
      const drawn = new FormData(asDrawn(formRef.current))
      const [, fields] = getSchema()

      for (const field of fields) {
        const value = readField(field, left)
        const isChanged = !deepEqual(value, readField(field, drawn))
        // In development React runs this twice, and the field has it already.
        const isHeld = deepEqual(value, store.get(valueAtom)[field.name])
        if (isChanged && !isHeld) {
          getHandles().get(field.name)?.change({ target: { value } })
        }
      }
    }
  }, [formRef, getHandles, getSchema, isHydrating, store])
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

// What a form sends for a field, as the field's control reports it. By the
// field's own name in a list too: its rows have just opened, each at the
// position it is named after.
function readField(field: Field, data: FormData): Value {
  const values = data.getAll(field.name).map(String)
  if (isCheckbox(field)) {
    return values.length > 0
  }
  if (isChips(field)) {
    return values
  }
  return values[0] ?? ''
}
