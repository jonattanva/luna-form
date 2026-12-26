import { useSyncExternalStore } from 'react'

const neverChanges = () => () => undefined

/**
 * What `read` answers in the HTML of a server and in the render that takes that
 * HTML over, which have to agree, and `false` in every other.
 */
export function useWhileHydrating(read: () => boolean): boolean {
  return useSyncExternalStore(neverChanges, () => false, read)
}
