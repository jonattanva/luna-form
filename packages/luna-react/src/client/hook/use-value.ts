import { deepEqual } from 'fast-equals'
import {
  holdValue,
  isEmptied,
  isUnanswered,
  isValidValue,
  type Field,
  type Nullable,
} from '@luna-form/core'
import { useSharedEntryAtom } from './use-entry-atom'
import { valueEntryAtom } from '../lib/value-store'
import { atom, useAtomValue, useSetAtom, useStore } from 'jotai'
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  useHostEntry,
  useHostEntryReader,
  type RowEntry,
} from './use-host-entry'
import { useKeepsValue } from '../context/keep-value-context'
import { useShownValueAtom } from './use-resolved-value'
import {
  forgetReports,
  noteReport,
  settleReports,
  takeEcho,
} from '../lib/late-echo'

// What a field goes by when it looks at its host: its default, and what the
// host hands it.
type Look = Readonly<{
  defaultValue: unknown
  found: boolean
  handed: unknown
}>

// What the host says of a field now, and whether it said the same when the field
// last looked. A host that does not have the field's row says nothing about it.
function readLook(entry: RowEntry, seen: Nullable<Look>) {
  const { found, handed } =
    seen && !entry.listed ? seen : { found: entry.found, handed: entry.value }
  const isUnmoved = seen?.found === found && Object.is(seen.handed, handed)
  return { found, handed, isUnmoved }
}

// Whether what a field holds stands over its default while the host hands it no
// value.
//
// An emptied field does. The host can store that as `null`, or as no value at
// all, and neither asks for the default, until a host that held the blank takes
// it back: a reset. So does a value the field came on screen with and the host
// does not name: a row a `value` rule adds is written before its fields mount.
function standsOverDefault(held: unknown, look: Look, seen: Nullable<Look>) {
  if (isEmptied(held)) {
    const isTakenBack =
      look.handed === undefined &&
      (seen?.handed === null || isEmptied(seen?.handed))
    return !isTakenBack
  }
  return !seen && !look.found
}

export function useValue(field: Field) {
  const { name } = field

  const skipNextOnChangeRef = useRef(false)

  // Whether the control has yet to take in the value last put in the field: one
  // it did not show already.
  const isTakingRef = useRef(false)

  // What the host last put in this field that the field did not already hold,
  // waiting for `takeHostChange`. Boxed, so a change to nothing is still one.
  const hostChangeRef = useRef<Nullable<{ value: unknown }>>(null)
  const entryAtom = useSharedEntryAtom(valueEntryAtom, name)
  const setValue = useSetAtom(entryAtom)
  const store = useStore()

  const [hasLookedAtom] = useState(() => atom(false))
  const shownAtom = useShownValueAtom(field, hasLookedAtom)
  const value = useAtomValue(shownAtom)

  // A control takes a value in from its own effects, which run before this one.
  useEffect(() => {
    isTakingRef.current = false
  }, [value])

  // The way out clears a field that does not keep its value (see `useInput`),
  // and in development React sends every field that way as it mounts, and back,
  // the same one. It comes back to what it held. Before the look at the host
  // below, which fills a field that holds nothing.
  const keepValue = useKeepsValue(field)
  const leftRef = useRef<Nullable<{ name: string; value: unknown }>>(null)
  useEffect(() => {
    const left = leftRef.current
    if (left?.name === name && store.get(entryAtom) === undefined) {
      setValue(left.value)
    }

    return () => {
      leftRef.current = keepValue ? null : { name, value: store.get(entryAtom) }
    }
  }, [entryAtom, keepValue, name, setValue, store])

  // What the field went by the last time it looked. It also looks when there is
  // nothing new to see: put away and shown again, or its definition built again
  // with an equal default.
  const seenRef = useRef<Nullable<Look>>(null)

  // This field's entry, and nothing else.
  //
  // The whole record used to arrive as a prop, which made this hook's effect a
  // function of every field's value: one keystroke anywhere re-ran it for every
  // field on the form. Subscribing to the one entry is what makes it a function
  // of this field's own value instead. The reactive reader is the right one
  // here: this hook re-applies whenever the entry moves, so it does not care
  // that a store arrives a commit after a prop would have. See `useHostEntry`.
  const { found, listed, value: hostValue } = useHostEntry(name)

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
        isTakingRef.current = !deepEqual(value, held)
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
  // moved past. Comparing with the value the field holds cannot tell that echo
  // from an undo, and an undo is the host putting back a value the field had,
  // which has to win: the order of the reports tells them apart. See
  // `readEcho`.
  const isLateEcho = useEffectEvent((handed: unknown) =>
    takeEcho(store, name, holdValue(field, handed))
  )

  const onEntryChange = useEffectEvent((entry: RowEntry) => {
    const seen = seenRef.current
    const held = store.get(entryAtom)
    const defaultValue = holdValue(field, field.defaultValue)

    const { found, handed, isUnmoved } = readLook(entry, seen)
    const look = { defaultValue, found, handed }
    seenRef.current = look

    // With nothing new from the host, what the field holds stays, whoever put
    // it there. Only a field still on its default goes on, to follow the one a
    // new definition brings.
    const isUntouched =
      held === undefined ||
      (isUnanswered(field, handed) && deepEqual(held, seen?.defaultValue))
    if (isUnmoved && !isUntouched) {
      return
    }

    // A field shown again starts from what the host holds, whatever it said
    // before. One in a row just added is still waiting for the host's answer.
    if (!seen && entry.listed) {
      forgetReports(store, name)
    }

    if (!isUnmoved && entry.listed && isLateEcho(handed)) {
      return
    }

    if (isValidValue(handed)) {
      applyValue(handed)
      return
    }

    if (isUnanswered(field, handed) && isValidValue(look.defaultValue)) {
      if (isUntouched || !standsOverDefault(held, look, seen)) {
        applyValue(look.defaultValue, true)
      }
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
    // caller says it on purpose. A field somebody emptied is empty already,
    // however the host stores that.
    if (found && !isEmptied(held)) {
      applyValue(handed)
    }
  })

  useEffect(() => {
    onEntryChange({ found, listed, value: hostValue })
    store.set(hasLookedAtom, true)
  }, [found, hasLookedAtom, hostValue, listed, field.defaultValue, store])

  const shouldSkipOnChange = useCallback(() => {
    if (skipNextOnChangeRef.current) {
      skipNextOnChangeRef.current = false
      return true
    }
    return false
  }, [])

  const isTakingValue = useCallback(() => isTakingRef.current, [])

  // A value the host was told this field holds, which it may hand back later
  // than the next one. See `isLateEcho`. A rule can write here before the field
  // has looked at what the host says by now, and that look still has to tell
  // the host's word from its echo. See `settleReports`.
  const readEntry = useHostEntryReader(name)
  const noteReported = useCallback(
    (value: unknown) => {
      const { handed, isUnmoved } = readLook(readEntry(), seenRef.current)
      if (isUnmoved) {
        settleReports(store, name, holdValue(field, handed))
      }
      noteReport(store, name, { value })
    },
    [field, name, readEntry, store]
  )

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
    isTakingValue,
    noteReported,
    setValue,
    shouldSkipOnChange,
    shownAtom,
    takeHostChange,
    value,
  } as const
}
