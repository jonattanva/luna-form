import { atom, useAtomValue, useStore, type Atom, type Getter } from 'jotai'
import {
  ReadHandedContext,
  type ReadHanded,
} from '../context/list-path-context'
import { createContext, use, useMemo } from 'react'
import { isValidValue } from '@luna-form/core'
import { valueEntryAtom } from '../lib/value-store'

/** An atom nobody writes: whoever reads it is never woken up by it. */
export const NO_VALUE = atom<unknown>(undefined)

/** What the field shows, for the description in it. See `useValue`. */
export const ShownValueContext = createContext<Atom<unknown>>(NO_VALUE)

/**
 * What the header of a row shows of a name: what the form holds under it and,
 * while it holds nothing, what the host handed. Nothing for a blank of the
 * host's.
 */
export function readShown(
  get: Getter,
  store: ReturnType<typeof useStore>,
  readHanded: ReadHanded,
  name: string
): NonNullable<unknown> | undefined {
  const held = get(valueEntryAtom(store, name))
  if (held !== undefined) {
    return held
  }

  const handed = readHanded(get, name)
  return isValidValue(handed) ? (handed ?? undefined) : undefined
}

/** The same, for a component that shows one name. */
export function useResolvedValue(name: string) {
  const readHanded = use(ReadHandedContext)
  const store = useStore()
  return useAtomValue(
    useMemo(
      () => atom((get) => readShown(get, store, readHanded, name)),
      [name, readHanded, store]
    )
  )
}
