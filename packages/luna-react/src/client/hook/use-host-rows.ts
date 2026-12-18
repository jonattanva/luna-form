import { clampRowCount, isRows } from '@luna-form/core'
import { atom, useAtomValue, useStore } from 'jotai'
import { useCallback, useMemo, useRef } from 'react'
import { hostEntryAtom, readHostEntry } from '../lib/host-value-store'
import { readEcho, rememberReport } from '../lib/late-echo'

type Rows = Array<Record<string, unknown>>

/**
 * What the host says about a list's rows, under the name the host gives the
 * list, and the row counts the list told it that it has not handed back yet.
 *
 * `count` is how many rows the host holds once the list's bounds are applied,
 * or `undefined` while the host says nothing about the list. The count and not
 * the rows: every keystroke inside a row hands the host a new array, and what a
 * row holds its own fields already follow, so subscribing to the rows would
 * render the list on every keystroke for nothing. `readRows` reads the rows
 * themselves at the moment they are needed.
 *
 * `noteCount` and `isLateCount` read the host's count by the rule a field
 * reads its values by (see `readEcho`): a count the list reported by adding
 * or removing and the host has not handed back yet, older than the latest, is
 * the host catching up. The count the list held before the first of them is
 * remembered with them, since the host can still hand that one back late.
 */
export function useHostRows(
  name: string,
  bounds: Readonly<{ min: number; max: number }>
) {
  const { min, max } = bounds
  const store = useStore()

  const rowsAtom = useMemo(() => hostEntryAtom(store, name), [name, store])
  const countAtom = useMemo(
    () =>
      atom((get) => {
        const entry = readHostEntry(get(rowsAtom).value)
        if (!entry.found) {
          return undefined
        }
        const length = isRows(entry.value) ? entry.value.length : 0
        return clampRowCount(length, { min, max })
      }),
    [max, min, rowsAtom]
  )
  const count = useAtomValue(countAtom)

  const readRows = useCallback((): Rows => {
    const { value } = readHostEntry(store.get(rowsAtom).value)
    return isRows(value) ? value : []
  }, [rowsAtom, store])

  const unechoedRef = useRef<number[]>([])

  const noteCount = useCallback((previous: number, next: number) => {
    if (previous === next) {
      return
    }
    if (unechoedRef.current.length === 0) {
      rememberReport(unechoedRef.current, previous)
    }
    rememberReport(unechoedRef.current, next)
  }, [])

  const isLateCount = useCallback((handed: number) => {
    const { late, unechoed } = readEcho(unechoedRef.current, handed, Object.is)
    unechoedRef.current = unechoed
    return late
  }, [])

  return { count, isLateCount, noteCount, readRows } as const
}
