import {
  createContributionAtom,
  createEntryAtom,
  type EntryAtomOf,
} from '../lib/store-helper'
import { useMemo } from 'react'
import { useStore, type PrimitiveAtom } from 'jotai'

/**
 * One entry of a record the whole form shares, as an atom of the component that
 * writes it and does not read it. Made here, the atom goes when the component
 * does. A component that reads the entry takes `useSharedEntryAtom`.
 */
export function useEntryAtom<T>(
  base: PrimitiveAtom<Record<string, T>>,
  name: string
) {
  return useMemo(() => createEntryAtom(base, name), [base, name])
}

/** The same for a record of contributions. See `createContributionAtom`. */
export function useContributionAtom<T>(
  base: PrimitiveAtom<Record<string, Record<string, T>>>,
  name: string,
  options: Readonly<{
    merge: (values: T[]) => T | undefined
    validateTarget: (target: string) => boolean
  }>
) {
  return useMemo(
    () => createContributionAtom(base, name, options),
    [base, name, options]
  )
}

/**
 * One entry of a record the whole form shares, as the atom every reader of the
 * name in this form shares. Re-renders the reader when the value under its name
 * changes, and only then. See `createAtomStore`.
 */
export function useSharedEntryAtom<T>(entryOf: EntryAtomOf<T>, name: string) {
  const store = useStore()
  return useMemo(() => entryOf(store, name), [entryOf, name, store])
}
