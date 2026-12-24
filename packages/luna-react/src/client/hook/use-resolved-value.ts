import {
  HostPathContext,
  ReadHandedContext,
  type ReadHanded,
} from '../context/list-path-context'
import { atom, useAtomValue, useStore, type Atom, type Getter } from 'jotai'
import { getHostEntry, readRowEntry } from './use-host-entry'
import { holdValue, isValidValue, type Field } from '@luna-form/core'
import { createContext, use, useMemo } from 'react'
import { valueEntryAtom } from '../lib/value-store'

/** An atom nobody writes: whoever reads it is never woken up by it. */
export const NO_VALUE = atom<unknown>(undefined)

/** What the field shows, for the description in it. See `useShownValueAtom`. */
export const ShownValueContext = createContext<Atom<unknown>>(NO_VALUE)

/**
 * What a name shows: what the form holds under it and, while it holds nothing,
 * what the host handed. Nothing for a blank of the host's.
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

/**
 * What a field shows, held the way the field holds it.
 *
 * It takes the host's value, or its default, from an effect, once it is drawn.
 * Until then it shows what that effect is about to put in the form: read from
 * the form alone, the field was blank in the first render and in the HTML a
 * server sends. From then on it shows what the form holds and no more: a rule
 * can leave the field with nothing while the host goes on holding a value.
 */
export function useShownValueAtom(field: Field, hasLookedAtom: Atom<boolean>) {
  const hostPath = use(HostPathContext)
  const store = useStore()
  return useMemo(() => {
    const readHanded: ReadHanded = (get, name) =>
      readRowEntry(getHostEntry(get, store, hostPath, name)).value

    return atom((get): NonNullable<unknown> | undefined =>
      get(hasLookedAtom)
        ? get(valueEntryAtom(store, field.name))
        : holdValue(
            field,
            readShown(get, store, readHanded, field.name) ?? field.defaultValue
          )
    )
  }, [field, hasLookedAtom, hostPath, store])
}

/** What the header of a row shows of a name. */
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
