import { atom, useAtomValue, useStore } from 'jotai'
import { isObject, isString, VALUE, type PreviewItem } from '@luna-form/core'
import { resolveValue } from '../lib/resolve-value'
import { useMemo } from 'react'
import { valueEntryAtom } from '../lib/value-store'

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
 * What a row holds right now under the paths its conditions read: the form's
 * own state over the initial value tree, for a `when` that has to follow what
 * the user types.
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
  conditions: readonly When[],
  initialValue?: Record<string, unknown> | unknown[] | null
): unknown {
  const store = useStore()

  // Made again only with the conditions, which the caller keeps from render to
  // render.
  const rowAtom = useMemo(() => {
    const paths = new Set(conditions.flatMap(readPaths))
    const entries = [...paths].map(
      (path) => [path, valueEntryAtom(store, `${name}.${path}`)] as const
    )
    return atom((get) => {
      const row: Record<string, unknown> = {}
      for (const [path, entry] of entries) {
        const value = get(entry)
        if (value !== undefined) {
          row[path] = value
        }
      }
      return row
    })
  }, [conditions, name, store])
  const live = useAtomValue(rowAtom)

  return useMemo(() => {
    const initial = initialValue ? resolveValue(name, initialValue) : undefined

    if (Object.keys(live).length === 0) {
      return initial
    }

    return isObject(initial)
      ? { ...(initial as Record<string, unknown>), ...live }
      : live
  }, [live, name, initialValue])
}
