import { atom, useAtomValue, useStore } from 'jotai'
import { isString, VALUE, type PreviewItem } from '@luna-form/core'
import { ReadHandedContext } from '../context/list-path-context'
import { readShown } from './use-resolved-value'
import { use, useMemo } from 'react'

type When = Exclude<PreviewItem, string>['when']

// The path of the row a condition reads, if any: the field it names, or the
// row's own `value` for a condition that names none.
function readPaths(when: When): string[] {
  if (when === undefined) {
    return []
  }
  if (isString(when) || Array.isArray(when)) {
    return [VALUE]
  }
  return [when.field ?? VALUE]
}

/**
 * What a row holds right now under the paths its conditions read, for a `when`
 * that has to follow what the user types.
 *
 * Subscribed to the entries of those paths and nothing else. The row used to
 * pick its keys out of the record every field writes into, on every write, so
 * each keystroke anywhere had every row walk every key in the form: with 1000
 * rows, 300 ms a keystroke.
 *
 * Only a condition needs this, and only a condition asks for it: the components
 * that own one render the child that calls this hook, so a row with no
 * condition to answer never subscribes at all.
 */
export function useLiveItemValue(
  name: string,
  conditions: readonly When[]
): Record<string, unknown> {
  const readHanded = use(ReadHandedContext)
  const store = useStore()

  // Made again only with the conditions, which the caller keeps from render to
  // render.
  const rowAtom = useMemo(() => {
    const paths = new Set(conditions.flatMap(readPaths))
    return atom((get) => {
      // A path that holds nothing is left out: an operator reads one that is
      // not there as none, and one that is there with nothing in it as no
      // number at all.
      const row: Record<string, unknown> = {}
      for (const path of paths) {
        const value = readShown(get, store, readHanded, `${name}.${path}`)
        if (value !== undefined) {
          row[path] = value
        }
      }
      return row
    })
  }, [conditions, name, readHanded, store])

  return useAtomValue(rowAtom)
}
