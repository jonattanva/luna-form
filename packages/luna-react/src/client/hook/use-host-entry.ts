import {
  hostEntryAtom,
  NO_ROW,
  readHostEntry,
  readHostValue,
  type HeldHostValue,
  type HostEntry,
} from '../lib/host-value-store'
import { HostPathContext, type HostPath } from '../context/list-path-context'
import { atom, useAtomValue, useStore, type Getter } from 'jotai'
import { use, useCallback, useMemo } from 'react'

/** What the host says about one field, and whether it has the field's row. */
export type RowEntry = HostEntry & { listed: boolean }

export function readRowEntry(held: HeldHostValue): RowEntry {
  return { ...readHostEntry(held.value), listed: held !== NO_ROW }
}

/** The host's entry for a name, read inside an atom, which then follows it. */
export function getHostEntry(
  get: Getter,
  store: ReturnType<typeof useStore>,
  hostPath: HostPath,
  name: string
): HeldHostValue {
  const path = hostPath(get, name)
  return path === undefined ? NO_ROW : get(hostEntryAtom(store, path))
}

/**
 * A field's entry in the host's record, whatever name the record has it by.
 *
 * A leaf inside a list is named after its row's stable id, while the record is
 * positional, and the two part company the moment a non-tail row is removed.
 * The translation lives in a context, so it has to happen where a context is in
 * scope -- which is why two earlier attempts, resolving the entry inside a
 * `memo` comparator, both ended with a field showing another row's value.
 */
export function useHostEntryAtom(name: string) {
  const hostPath = use(HostPathContext)
  const store = useStore()
  return useMemo(
    () => atom((get) => getHostEntry(get, store, hostPath, name)),
    [hostPath, name, store]
  )
}

/**
 * What the host says about one field. Re-renders this field when its own entry
 * changes, and only then.
 */
export function useHostEntry(name: string): RowEntry {
  return readRowEntry(useAtomValue(useHostEntryAtom(name)))
}

/** What the host says about a field by its name in the store, at this moment. */
export function readFieldEntry(
  store: ReturnType<typeof useStore>,
  hostPath: HostPath,
  name: string
): RowEntry {
  const path = hostPath(store.get, name)
  return readRowEntry(
    path === undefined ? NO_ROW : { value: readHostValue(store, path) }
  )
}

/**
 * The same answer, read at the moment it is asked rather than at the moment the
 * component rendered.
 *
 * For a reader that decides once and marks itself done. The store is written
 * from the form's effect, and a parent's effects run after its children's, so a
 * child asking during its own effect is always one commit behind. Asking from
 * the microtask that follows the commit is not: every effect in that commit has
 * run by then, the form's write included.
 */
export function useHostEntryReader(name: string): () => RowEntry {
  const hostPath = use(HostPathContext)
  const store = useStore()

  // Stable, so an effect can depend on it without re-running every render.
  return useCallback(
    () => readFieldEntry(store, hostPath, name),
    [hostPath, name, store]
  )
}
