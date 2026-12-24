import { atom } from 'jotai'
import { createAtomStore, isUnder } from './store-helper'
import type { RuleChain, ValueCause, ValueOrigin } from '../../type'

const store = createAtomStore<unknown>()

export const valueAtom = store.atom
export const valueEntryAtom = store.entry
export const clearInputValueAtom = store.clear

// What a `value` change event has delivered to each target, and what it still
// owes one. Both are keyed by the target rather than by the source that
// produced them, because they describe the target: more than one source can
// point at the same field, and the field that receives an auto-fill is
// rendered by a different component than the one that sends it.
//
// Plain atoms rather than `createAtomStore`: only the record itself is ever
// read or written, and the family of per-name atoms that helper also builds
// would be dead weight in the bundle.

// What was last written under each name, other than in the field itself:
// `filled`, the value a rule put in it, and `given`, the one that came with a
// row a rule gave its list. Under the name of a list, `rowsFrom` is who last
// said which rows it has: none while they are the ones it opens with by itself,
// or the ones the host put back.
//
// Tells "still what a rule wrote" apart from "somebody has answered this", which
// emptiness cannot: a target carrying a transform is non-empty from the source's
// very first keystroke. Only `filled` mirrors its source: what came with a row
// is the row's.
export const writtenAtom = atom<
  Readonly<
    Record<
      string,
      Readonly<{
        filled?: unknown
        given?: unknown
        rowsFrom?: ValueOrigin['source'] | 'host'
      }>
    >
  >
>({})

// A delivery held back because the caret was inside the target when it came
// due, released when the field is left. See `use-input-core`.
//
// One at a time, not a record: only one field can hold the caret, so only one
// delivery can ever be waiting on it.
export const pendingAutoFillAtom = atom<{
  chain: RuleChain
  target: string
  value: unknown
} | null>(null)

// What set off the last write that brings a field onto the screen to run its
// rules without a change of its own: rows a rule, an agent or the host
// assigned, a row added by hand, a rule that shows a field. Keyed by the name
// the write reached -- the field or the row -- and read by the run a field
// makes when it first holds a value, so what that run sets off is reported with
// the cause of the write that started it rather than as the form opening.
//
// A field taken off the screen takes the entries it was under with it: they
// were about the write that brought it, and a field that comes back later was
// brought by something else.
export const ruleCauseAtom = atom<Readonly<Record<string, ValueCause>>>({})

// The cause recorded for `name`: its own entry, or that of the nearest list,
// row or container it sits in. `undefined` when no write reached it.
export function findRuleCause(
  record: Readonly<Record<string, ValueCause>>,
  name: string
): ValueCause | undefined {
  let found: string | undefined
  for (const key of Object.keys(record)) {
    if (isUnder(name, [key]) && (!found || key.length > found.length)) {
      found = key
    }
  }

  return found === undefined ? undefined : record[found]
}

// The record without the entries `name` is under. The same record when there is
// none, so a write of it is no change to anyone reading it.
export function dropRuleCause(
  record: Readonly<Record<string, ValueCause>>,
  name: string
): Readonly<Record<string, ValueCause>> {
  const keys = Object.keys(record).filter((key) => isUnder(name, [key]))
  if (keys.length === 0) {
    return record
  }

  const next = { ...record }
  for (const key of keys) {
    delete next[key]
  }
  return next
}

// When a person last changed each field, or the rows of a list, by name: a
// number that only grows, shared by every form on the page, so a form that
// starts over on a new store never hands out one it gave before. Written by a
// person's change alone -- not by a change event, a value the host puts in or
// what an agent writes -- and read by the tools of a form with `agent`, so a
// fill leaves alone what a person changed that the agent was not told of.
export const touchedAtom = atom<Readonly<Record<string, number>>>({})

let touches = 0

// Notes a person's change to a field, or to a list's rows.
export const touchAtom = atom(null, (get, set, name: string) => {
  set(touchedAtom, { ...get(touchedAtom), [name]: ++touches })
})
