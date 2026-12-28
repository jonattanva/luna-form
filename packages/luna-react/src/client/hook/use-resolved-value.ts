import { useAtomValue } from 'jotai'
import { useSharedEntryAtom } from './use-entry-atom'
import { valueEntryAtom } from '../lib/value-store'

/**
 * Resolves the display value for a field by checking its reported
 * atom value first, then falling back to an initial value.
 */
export function useResolvedValue(name: string, initialValue?: unknown) {
  const atomValue = useAtomValue(useSharedEntryAtom(valueEntryAtom, name))
  return atomValue ?? initialValue
}
