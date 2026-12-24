import { clampRowCount, isRows } from '@luna-form/core'
import { atom, useAtomValue, useStore, type PrimitiveAtom } from 'jotai'
import { deepEqual } from 'fast-equals'
import {
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
} from 'react'
import { HostPathContext } from '../context/list-path-context'
import {
  readRowEntry,
  useHostEntryAtom,
  useHostEntryReader,
} from './use-host-entry'
import { findAnswered, rememberReport, type RowsReport } from '../lib/late-echo'
import type { ListRows } from '../lib/compose-list-value'

// The rows of a list by their stable ids, in order.
type Items = readonly number[]

/**
 * What the host says about a list's rows, and under which name (`path`): none
 * while the list is in a row the host does not have.
 *
 * `count` is how many rows the host holds once the list's bounds are applied,
 * or `undefined` while the host says nothing about the list. The count and not
 * the rows: every keystroke inside a row hands the host a new array, and what a
 * row holds its own fields already follow, so subscribing to the rows would
 * render the list on every keystroke for nothing. `readRows` reads the rows
 * themselves at the moment they are needed.
 *
 * `heldItemsAtom` keeps the rows the host's record holds, by position: the ones
 * on screen, until the list adds or removes one. The record goes on holding the
 * rows from before that until the host answers, if it ever does -- a host can
 * hand `value` once and never again -- and read by the new positions, it gave a
 * row that moved up, or one just added, the values of the row that was there.
 *
 * `noteRows` keeps the rows each time the list reports more or fewer, and
 * `takeRows` the ones it takes from the host. Until the host hands back the
 * last ones reported (`isBehind`), how many it holds is not its own word. A
 * host that does not listen (`isHeard`) is told of none, and has none to hand
 * back.
 *
 * `readOwn` reads what the rows named hold now.
 */
export function useHostRows(
  name: string,
  items: Items,
  options: Readonly<{
    heldItemsAtom: PrimitiveAtom<Items>
    isHeard: boolean
    max: number
    min: number
    readOwn: (items: Items) => ListRows
  }>
) {
  const { heldItemsAtom, isHeard, min, max, readOwn } = options
  const store = useStore()

  const hostPath = use(HostPathContext)
  const path = useAtomValue(
    useMemo(() => atom((get) => hostPath(get, name)), [hostPath, name])
  )

  const entryAtom = useHostEntryAtom(name)
  const countAtom = useMemo(
    () =>
      atom((get) => {
        const { found, value } = readRowEntry(get(entryAtom))
        return found
          ? clampRowCount(rowsOf(value).length, { min, max })
          : undefined
      }),
    [entryAtom, max, min]
  )
  const count = useAtomValue(countAtom)

  const readEntry = useHostEntryReader(name)
  const readRows = useCallback(() => rowsOf(readEntry().value), [readEntry])

  // The rows the list has, from the moment it decides on them: the host can
  // speak again before they are on screen.
  const ownItemsRef = useRef(items)

  // The rows reported that the host has not handed back yet, oldest first,
  // after the ones it held when the first of them was.
  const unechoedRef = useRef<RowsReport[]>([])

  // The rows the host last handed.
  const seenRowsRef = useRef<ListRows>(null)

  const noteRows = useCallback(
    (previous: RowsReport, next: RowsReport) => {
      ownItemsRef.current = next.items
      if (!isHeard || previous.items.length === next.items.length) {
        return
      }
      const unechoed = unechoedRef.current
      const latest = unechoed.pop() ?? {
        items: previous.items,
        rows: seenRowsRef.current ?? [],
      }
      rememberReport(unechoed, { ...latest, until: previous.rows })
      rememberReport(unechoed, next)
    },
    [isHeard]
  )

  const takeRows = useCallback(
    (next: Items) => {
      ownItemsRef.current = next
      store.set(heldItemsAtom, next)
    },
    [heldItemsAtom, store]
  )

  const isBehind = useCallback(() => unechoedRef.current.length > 0, [])

  // Read from the record, under the name it has the list by at that moment. A
  // list in a row hears of a write after the list above it, which has placed
  // the row by then. See `collect`.
  const readAnswer = useEffectEvent(() => {
    const { listed, value } = readEntry()
    const rows = rowsOf(value)
    // A host that does not have this list's row says nothing about the list.
    // Neither do the same rows handed again: a host that writes its `value`
    // inline hands a new record on every render.
    if (!listed || deepEqual(rows, seenRowsRef.current)) {
      return
    }
    seenRowsRef.current = rows

    const reports = unechoedRef.current.map((report) =>
      report.until ? report : { ...report, until: readOwn(report.items) }
    )
    const answered = findAnswered(
      reports,
      rows,
      clampRowCount(rows.length, { min, max })
    )

    const at = reports.indexOf(answered[0])
    const isLast = at === reports.length - 1
    unechoedRef.current =
      at === -1 || isLast ? [] : unechoedRef.current.slice(at)
    store.set(
      heldItemsAtom,
      at === -1 ? ownItemsRef.current : agreedItems(answered)
    )
  })

  useEffect(() => {
    readAnswer()
    return store.sub(entryAtom, () => readAnswer())
  }, [entryAtom, store])

  return {
    count,
    isBehind,
    noteRows,
    path,
    readRows,
    takeRows,
  } as const
}

function rowsOf(value: unknown): ListRows {
  return isRows(value) ? value : []
}

// The row at each position, or none where the reports the host can be handing
// back differ: whose value is there is not known, so no row takes it.
function agreedItems([first, ...others]: readonly RowsReport[]): Items {
  return first.items.map((id, at) =>
    others.every(({ items }) => items[at] === id) ? id : -1
  )
}
