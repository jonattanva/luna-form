import { deepEqual } from 'fast-equals'
import {
  hasOwn,
  holdValue,
  isEmptied,
  isValidValue,
  type Field,
  type Nullable,
} from '@luna-form/core'
import { useSharedEntryAtom } from './use-entry-atom'
import { valueAtom, valueEntryAtom } from '../lib/value-store'
import { atom, useAtomValue, useSetAtom, useStore } from 'jotai'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'
import { useHostEntryReader, useHostWord } from './use-host-entry'
import { useKeepsValue } from '../context/keep-value-context'
import {
  getHostValue,
  type HeldHostValue,
  type HostEntry,
} from '../lib/host-value-store'

// What the host put in a field that the field did not already hold. A host that
// says again what it had said has changed nothing: the form is still opening.
type HostChange = Readonly<{ source: 'host' | 'mount'; value: unknown }>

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

// What a field takes when it looks at its host: what the host has for it or,
// when it has nothing, the field's default. Nothing when what the field holds
// stays. `seen` is what it went by the last time, and `isNews` whether the host
// has said something since.
function takeFromHost(
  handed: HostEntry,
  {
    defaultValue,
    held,
    isNews,
    seen,
  }: Readonly<{
    defaultValue: unknown
    held: unknown
    isNews: boolean
    seen: Nullable<Look>
  }>
): Nullable<{ value: unknown }> {
  if (isValidValue(handed.value)) {
    return isNews ? { value: handed.value } : null
  }

  // With nothing new from the host, what the field holds stays, whoever put it
  // there. Only a field still on its default goes on, to follow the one a new
  // definition brings.
  const isOnDefault = deepEqual(held, seen?.defaultValue)
  if (!isNews && !isOnDefault) {
    return null
  }

  if (isValidValue(defaultValue)) {
    return isOnDefault || !standsOverDefault(held, seen, handed)
      ? { value: defaultValue }
      : null
  }

  // The host names this field and holds nothing in it, which is a statement and
  // not a gap: the field is meant to be empty. Only reachable once the two
  // branches above have declined, so a caller passing a partial object still
  // leaves untouched fields -- and any `defaultValue` -- exactly where they
  // were.
  //
  // Without this a field could be filled from the outside but never cleared from
  // the outside, because neither `undefined`, `null` nor `''` is a value worth
  // re-feeding by the measure above. `withDeclaredFields` is how a caller says
  // it on purpose. A field somebody emptied is empty already, however the host
  // stores that.
  return handed.found && !isEmptied(held) ? { value: handed.value } : null
}

export function useValue(field: Field) {
  const { name } = field

  const skipNextOnChangeRef = useRef(false)

  // Waiting for `takeHostChange`.
  const hostChangeRef = useRef<Nullable<HostChange>>(null)
  const entryAtom = useSharedEntryAtom(valueEntryAtom, name)
  const setValue = useSetAtom(entryAtom)
  const store = useStore()

  // The way out clears a field that does not keep its value (see `useInput`),
  // and in development React sends every field that way as it mounts, and back,
  // the same one. It comes back to what it held. Before the look at the host
  // below, which fills a field that holds nothing. Read from the record: nobody
  // is reading the field's own entry by then, and it no longer follows.
  const losesValue = !useKeepsValue(field)
  const leftRef = useRef<Nullable<{ name: string; value: unknown }>>(null)
  useEffect(() => {
    const left = leftRef.current
    if (left?.name === name && !hasOwn(store.get(valueAtom), name)) {
      setValue(left.value)
    }

    return () => {
      leftRef.current = losesValue
        ? { name, value: store.get(valueAtom)[name] }
        : null
    }
  }, [losesValue, name, setValue, store])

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

  // What the field shows: what the form holds and, while it holds nothing, what
  // the field is about to take. It looks at its host from an effect, once it is
  // drawn: read from the form alone, it was blank in the first render, the only
  // one a server makes.
  const shownAtom = useMemo(
    () =>
      atom((get): NonNullable<unknown> | undefined => {
        const held = get(entryAtom)
        if (held !== undefined) {
          return held
        }

        const taken = takeFromHost(getHostValue(get, store, path), {
          defaultValue: holdValue(field, field.defaultValue),
          held,
          isNews: true,
          seen: null,
        })
        return taken ? (holdValue(field, taken.value) ?? undefined) : held
      }),
    [entryAtom, field, path, store]
  )
  const value = useAtomValue(shownAtom)

  // Whether the control has yet to take in the value it is given: from the
  // commit that gives it one until its own effects have run, which is before
  // the second of these.
  const isTakingRef = useRef(true)
  useLayoutEffect(
    () => () => {
      isTakingRef.current = true
    },
    [value]
  )
  useEffect(() => {
    isTakingRef.current = false
  }, [value])
  const isTakingValue = useCallback(() => isTakingRef.current, [])

  const applyValue = useEffectEvent(
    (rawValue: unknown, source: HostChange['source']) => {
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
        skipNextOnChangeRef.current = true

        // This is the host changing its mind -- an undo, a record swapped
        // underneath, a reset -- and what the field's `state` rules decided rested
        // on the value it held before.
        hostChangeRef.current = { source, value: held }
      }

      setValue(held)
    }
  )

  const onWord = useEffectEvent(() => {
    const seen = seenRef.current
    const defaultValue = holdValue(field, field.defaultValue)
    seenRef.current = { defaultValue, path, word }

    // A row that moved holds what its list put in it, and reads another entry.
    const isMoved = seen !== null && seen.path !== path
    // The effects of the control run before this one, and it can correct in them
    // what it was drawn with: that is newer than what the host said.
    const held = store.get(entryAtom)
    const isCorrected = held !== undefined && !deepEqual(held, value)
    const isNews = word !== seen?.word && !isMoved && !isCorrected
    const taken = takeFromHost(readEntry(), {
      defaultValue,
      held,
      isNews,
      seen,
    })
    if (taken) {
      applyValue(taken.value, isNews && word.isRepeated ? 'mount' : 'host')
    }
  })

  useEffect(() => {
    onWord()
  }, [field.defaultValue, path, word])

  // Whether the control may be saying again what it was handed, rather than
  // somebody choosing it: as it takes a value in, and in the first change after
  // one of the host's.
  const shouldSkipOnChange = useCallback(() => {
    const isAnswer = isTakingRef.current || skipNextOnChangeRef.current
    skipNextOnChangeRef.current = false
    return isAnswer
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
    isTakingValue,
    setValue,
    shouldSkipOnChange,
    shownAtom,
    takeHostChange,
    value,
  } as const
}
