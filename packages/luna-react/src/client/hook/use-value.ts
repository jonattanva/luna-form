import { deepEqual } from 'fast-equals'
import {
  holdValue,
  isValidValue,
  type Field,
  type Nullable,
} from '@luna-form/core'
import { useEntryAtom } from './use-entry-atom'
import { valueAtom } from '../lib/value-store'
import { useAtom, useStore } from 'jotai'
import { useCallback, useEffect, useRef, useEffectEvent } from 'react'
import { useHostEntry } from './use-host-entry'

// How many reports a field remembers while the host has not handed any back. A
// host that takes reports and never echoes them would otherwise grow the list
// for as long as the user types.
const MAX_UNECHOED = 64

export function useValue(field: Field) {
  const { name } = field

  const skipNextOnChangeRef = useRef(false)

  // What this field reported through `onValueChange` that the host has not
  // handed back yet, oldest first. See `isLateEcho`.
  const unechoedRef = useRef<unknown[]>([])

  // What the host last put in this field that the field did not already hold,
  // waiting for `takeHostChange`. Boxed, so a change to nothing is still one.
  const hostChangeRef = useRef<Nullable<{ value: unknown }>>(null)
  const entryAtom = useEntryAtom(valueAtom, name)
  const [value, setValue] = useAtom(entryAtom)
  const store = useStore()

  // This field's entry, and nothing else.
  //
  // The whole record used to arrive as a prop, which made this hook's effect a
  // function of every field's value: one keystroke anywhere re-ran it for every
  // field on the form. Subscribing to the one entry is what makes it a function
  // of this field's own value instead. The reactive reader is the right one
  // here: this hook re-applies whenever the entry moves, so it does not care
  // that a store arrives a commit after a prop would have. See `useHostEntry`.
  const { found, value: hostValue } = useHostEntry(name)

  const applyValue = useEffectEvent((rawValue: unknown, silent = false) => {
    // The host's value and a `defaultValue` come in by the same door as
    // everything else a field holds: a date as `yyyy-MM-dd`. See `holdValue`.
    //
    // Not through `advanced.transform` (see `useInputCore`): a value that
    // arrives is kept as it came, or a list, which reports every row when one
    // is added or removed, would save it rewritten with nobody touching it.
    const held = holdValue(field, rawValue)

    // A late echo never gets here (see `isLateEcho`), so a value that differs
    // from the store is the host's own.
    //
    // Compared with what the store holds now, not with what this field last
    // rendered: a field emptied by another field's `state` rule is cleared in
    // the store at once but renders the emptied value later, and a host that
    // answers in between hands back that very clear. Read off the render, the
    // echo looked like the host changing its mind, and the field withdrew the
    // rules it had standing -- hiding what another rule had just shown.
    if (!deepEqual(store.get(entryAtom), held)) {
      if (!silent) {
        skipNextOnChangeRef.current = true
      }

      // Not the echo of a change the field made: the latest one reaches the
      // store first, so by the time the host hands it back the two agree, and
      // an older one is passed over before this. This is the host changing its
      // mind -- an undo, a record swapped underneath, a reset -- and what the
      // field's `state` rules decided rested on the value it held before.
      hostChangeRef.current = { value: held }
    }

    setValue(held)
  })

  // Whether the host's value is the echo of a report this field has already
  // moved past.
  //
  // A controlled host hands each report back through `value`, and how soon
  // depends on the host: one whose store answers a task later can hand back
  // `a` after the user has typed `ab`. Taken as the host's word, that `a`
  // overwrote the field, the `b` was gone, and every later letter was typed
  // into the shortened text -- with the caret thrown back, in a control that
  // keeps its own. Comparing with the value the field holds cannot tell that
  // echo from an undo, and remembering every value the field ever held cannot
  // either: an undo is the host putting back a value the field had, and it
  // has to win.
  //
  // What tells them apart is the order of the reports. The host hands them
  // back in the order the field made them, so a value among those not handed
  // back yet, older than the latest, is the host catching up: it is passed
  // over, with every report before it. The latest itself means the host has
  // caught up. Anything else is the host's own -- a value the field never
  // reported, or one it reported before the host last caught up, which is
  // what an undo hands back -- and starts the count again.
  //
  // The oldest match is the one taken: a field that reported `a`, then ``,
  // then `a` again passes over the echoes of the first `a` and of ``, and
  // the echo of the last `a` is the host catching up.
  const isLateEcho = useEffectEvent((found: boolean, newValue: unknown) => {
    const unechoed = unechoedRef.current
    const at = found
      ? unechoed.findIndex((reported) =>
          deepEqual(reported, holdValue(field, newValue))
        )
      : -1

    if (at === -1 || at === unechoed.length - 1) {
      unechoedRef.current = []
      return false
    }

    unechoedRef.current = unechoed.slice(at + 1)
    return true
  })

  const onEntryChange = useEffectEvent((found: boolean, newValue: unknown) => {
    if (isLateEcho(found, newValue)) {
      return
    }

    if (isValidValue(newValue)) {
      applyValue(newValue)
      return
    }

    if (isValidValue(field.defaultValue)) {
      applyValue(field.defaultValue, true)
      return
    }

    // The host names this field and holds nothing in it, which is a statement
    // and not a gap: the field is meant to be empty. Only reachable once the
    // two branches above have declined, so a caller passing a partial object
    // still leaves untouched fields -- and any `defaultValue` -- exactly where
    // they were.
    //
    // Without this a field could be filled from the outside but never cleared
    // from the outside, because neither `undefined`, `null` nor `''` is a value
    // worth re-feeding by the measure above. `withDeclaredFields` is how a
    // caller says it on purpose.
    if (found) {
      applyValue(newValue)
    }
  })

  useEffect(() => {
    onEntryChange(found, hostValue)
  }, [found, hostValue, field.defaultValue])

  const shouldSkipOnChange = useCallback(() => {
    if (skipNextOnChangeRef.current) {
      skipNextOnChangeRef.current = false
      return true
    }
    return false
  }, [])

  // A value this field reported to the host, which the host may hand back
  // later than the next one. See `isLateEcho`.
  const noteReported = useCallback((reported: unknown) => {
    const unechoed = unechoedRef.current
    unechoed.push(reported)
    if (unechoed.length > MAX_UNECHOED) {
      unechoed.shift()
    }
  }, [])

  // Read once, from the effect after this hook's own: the field re-runs its
  // `state` rules on what the host put back. See `useReplayedChangeEvents`.
  const takeHostChange = useCallback(() => {
    const change = hostChangeRef.current
    hostChangeRef.current = null
    return change
  }, [])

  // The host's entry is handed on with the rest, so whoever needs to know when
  // it moves does not subscribe to it a second time.
  return {
    hostFound: found,
    hostValue,
    noteReported,
    setValue,
    shouldSkipOnChange,
    takeHostChange,
    value,
  } as const
}
