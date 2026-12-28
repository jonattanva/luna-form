import { atom, useAtomValue, type Atom } from 'jotai'
import { createContext } from 'react'
import { useSharedEntryAtom } from './use-entry-atom'
import { valueEntryAtom } from '../lib/value-store'

/** An atom nobody writes: whoever reads it is never woken up by it. */
export const NO_VALUE = atom<unknown>(undefined)

/** What the field shows, for the description in it. See `useValue`. */
export const ShownValueContext = createContext<Atom<unknown>>(NO_VALUE)

/**
 * Resolves the display value for a field by checking its reported
 * atom value first, then falling back to an initial value.
 */
export function useResolvedValue(name: string, initialValue?: unknown) {
  const atomValue = useAtomValue(useSharedEntryAtom(valueEntryAtom, name))
  return atomValue ?? initialValue
}
