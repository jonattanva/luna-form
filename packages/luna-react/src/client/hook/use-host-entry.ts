import {
  hostEntryAtom,
  readHostValue,
  type HeldHostValue,
  type HostEntry,
} from '../lib/host-value-store'
import { ListPathContext } from '../context/list-path-context'
import { use, useCallback, useMemo } from 'react'
import { useAtomValue, useStore } from 'jotai'

/**
 * What the host last said of a field, or was last told of it, and the name its
 * record has the field under. Renders the field when that is something else, and
 * only then: what the host hands back of what it was told is no news. See
 * `tellHost`.
 *
 * A leaf inside a list is named after its row's stable id, while the record is
 * positional, and the two part company the moment a non-tail row is removed.
 * The translation lives in a context, so it has to happen where a context is in
 * scope -- which is why two earlier attempts, resolving the entry inside a
 * `memo` comparator, both ended with a field showing another row's value.
 */
export function useHostWord(
  name: string
): Readonly<{ path: string; word: HeldHostValue }> {
  const path = use(ListPathContext)(name)
  const store = useStore()
  const word = useAtomValue(
    useMemo(() => hostEntryAtom(store, path), [path, store])
  )
  return { path, word }
}

/**
 * What the host holds for a field, read at the moment it is asked rather than
 * at the moment the component rendered.
 *
 * For a reader that decides once and marks itself done. The store is written
 * from the form's effect, and a parent's effects run after its children's, so a
 * child asking during its own effect is always one commit behind. Asking from
 * the microtask that follows the commit is not: every effect in that commit has
 * run by then, the form's write included.
 */
export function useHostEntryReader(name: string): () => HostEntry {
  const path = use(ListPathContext)(name)
  const store = useStore()

  // Stable, so an effect can depend on it without re-running every render.
  return useCallback(() => readHostValue(store, path), [path, store])
}
