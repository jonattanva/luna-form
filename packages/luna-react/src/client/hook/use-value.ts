import { deepEqual } from 'fast-equals'
import {
  holdValue,
  isEmptied,
  isValidValue,
  type Field,
  type Nullable,
} from '@luna-form/core'
import { useSharedEntryAtom } from './use-entry-atom'
import { valueEntryAtom } from '../lib/value-store'
import { useAtom, useStore } from 'jotai'
import { useCallback, useEffect, useRef, useEffectEvent } from 'react'
import { useHostEntryReader, useHostWord } from './use-host-entry'
import { useKeepsValue } from '../context/keep-value-context'
import type { HeldHostValue, HostEntry } from '../lib/host-value-store'

// What a field went by the last time it looked at its host.
type Look = Readonly<{
  defaultValue: unknown
  path: string
  word: HeldHostValue
}>

// Whether what a field holds stands over its default when the host has no value
// for it.
//
// An emptied field does, until the host takes the value away of its own accord:
// a reset. So does a value the field came on screen with and the host does not
// name: a row a `value` rule adds is written before its fields mount.
function standsOverDefault(
  held: unknown,
  seen: Nullable<Look>,
  { found, value }: HostEntry
) {
  return isEmptied(held) ? !seen || value !== undefined : !seen && !found
}

export function useValue(field: Field) {
  const { name } = field

  const skipNextOnChangeRef = useRef(false)

  // What the host last put in this field that the field did not already hold,
  // waiting for `takeHostChange`. Boxed, so a change to nothing is still one.
  const hostChangeRef = useRef<Nullable<{ value: unknown }>>(null)
  const entryAtom = useSharedEntryAtom(valueEntryAtom, name)
  const [value, setValue] = useAtom(entryAtom)
  const store = useStore()

  // The way out clears a field that does not keep its value (see `useInput`),
  // and in development React sends every field that way as it mounts, and back,
  // the same one. It comes back to what it held. Before the look at the host
  // below, which fills a field that holds nothing.
  const losesValue = !useKeepsValue(field)
  const leftRef = useRef<Nullable<{ name: string; value: unknown }>>(null)
  useEffect(() => {
    const left = leftRef.current
    if (left?.name === name && store.get(entryAtom) === undefined) {
      setValue(left.value)
    }

    return () => {
      leftRef.current = losesValue
        ? { name, value: store.get(entryAtom) }
        : null
    }
  }, [entryAtom, losesValue, name, setValue, store])

  // What the field went by the last time it looked. It also looks when there is
  // nothing new to see: put away and shown again, or its definition built again
  // with an equal default.
  const seenRef = useRef<Nullable<Look>>(null)

  // This field's entry, and nothing else.
  //
  // The whole record used to arrive as a prop, which made this hook's effect a
  // function of every field's value: one keystroke anywhere re-ran it for every
  // field on the form. Subscribing to the one entry is what makes it a function
  // of what the host says of this field instead. See `useHostWord`.
  const { path, word } = useHostWord(name)
  const readEntry = useHostEntryReader(name)

  const applyValue = useEffectEvent((rawValue: unknown, silent = false) => {
    // The host's value and a `defaultValue` come in by the same door as
    // everything else a field holds: a date as `yyyy-MM-dd`. See `holdValue`.
    //
    // Not through `advanced.transform` (see `useInputCore`): a value that
    // arrives is kept as it came, or a list, which reports every row when one
    // is added or removed, would save it rewritten with nobody touching it.
    const held = holdValue(field, rawValue)

    // What the host hands back of what it was told never gets here, so a value
    // that differs from the store is the host's own.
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

      // This is the host changing its mind -- an undo, a record swapped
      // underneath, a reset -- and what the field's `state` rules decided rested
      // on the value it held before.
      hostChangeRef.current = { value: held }
    }

    setValue(held)
  })

  const onWord = useEffectEvent(() => {
    const seen = seenRef.current
    const defaultValue = holdValue(field, field.defaultValue)
    seenRef.current = { defaultValue, path, word }

    // A row that moved holds what its list put in it, and reads another entry.
    const isMoved = seen !== null && seen.path !== path
    const isNews = word !== seen?.word && !isMoved

    // With nothing new from the host, what the field holds stays, whoever put
    // it there. Only a field still on its default goes on, to follow the one a
    // new definition brings.
    const held = store.get(entryAtom)
    const handed = readEntry()
    const isOnDefault =
      deepEqual(held, seen?.defaultValue) && !isValidValue(handed.value)
    if (!isNews && !isOnDefault) {
      return
    }

    if (isValidValue(handed.value)) {
      applyValue(handed.value)
      return
    }

    if (isValidValue(defaultValue)) {
      if (isOnDefault || !standsOverDefault(held, seen, handed)) {
        applyValue(defaultValue, true)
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
    if (handed.found && !isEmptied(held)) {
      applyValue(handed.value)
    }
  })

  useEffect(() => {
    onWord()
  }, [field.defaultValue, path, word])

  const shouldSkipOnChange = useCallback(() => {
    if (skipNextOnChangeRef.current) {
      skipNextOnChangeRef.current = false
      return true
    }
    return false
  }, [])

  // Read once, from the effect after this hook's own: the field re-runs its
  // `state` rules on what the host put back. See `useReplayedChangeEvents`.
  const takeHostChange = useCallback(() => {
    const change = hostChangeRef.current
    hostChangeRef.current = null
    return change
  }, [])

  // The host's word is handed on with the rest, so whoever needs to know when it
  // speaks does not subscribe to it a second time.
  return {
    hostWord: word,
    setValue,
    shouldSkipOnChange,
    takeHostChange,
    value,
  } as const
}
