import { deepEqual } from 'fast-equals'
import { isEmptied, isEmpty, isRows } from '@luna-form/core'
import type { createStore } from 'jotai'
import { isUnder } from './store-helper'
import type { ListRows } from './compose-list-value'

type Store = ReturnType<typeof createStore>

/**
 * How many reports are remembered while the host has not handed any back. A
 * host that takes reports and never echoes them would otherwise grow the list
 * for as long as the user goes on.
 */
const MAX_UNECHOED = 64

/** What the host handed back, read against what is still waiting for it. */
export type EchoReading<T> = Readonly<{
  late: boolean
  unechoed: T[]
}>

/**
 * Remembers a report the host may hand back later than the next one, dropping
 * the oldest once there are more than `MAX_UNECHOED`. A value dropped that way
 * and handed back afterwards reads as the host's own.
 */
export function rememberReport<T>(unechoed: T[], reported: T): void {
  unechoed.push(reported)
  if (unechoed.length > MAX_UNECHOED) {
    unechoed.shift()
  }
}

/**
 * Whether what the host handed back is the echo of a report already moved
 * past, and what is still waiting once it is read.
 *
 * A controlled host hands reports back in the order they were made, and how
 * soon depends on the host. So a report among those not handed back yet, older
 * than the latest, is the host catching up: it is passed over, with every
 * report before it. The latest itself means the host has caught up. Anything
 * else is the host's own -- a value never reported, or one reported before the
 * host last caught up, which is what an undo hands back -- and starts the count
 * again.
 *
 * The oldest match is the one taken: reports `a`, ``, `a` pass over the echoes
 * of the first `a` and of ``, and the echo of the last `a` is the host caught
 * up.
 */
export function readEcho<T, H = T>(
  unechoed: readonly T[],
  handed: H,
  same: (reported: T, handed: H) => boolean
): EchoReading<T> {
  const at = unechoed.findIndex((reported) => same(reported, handed))

  if (at === -1 || at === unechoed.length - 1) {
    return { late: false, unechoed: [] }
  }

  return { late: true, unechoed: unechoed.slice(at + 1) }
}

/**
 * Whether what the host hands is what was reported. A blank comes back the way
 * the host stores one: an empty text, `null`, or no value at all. Of the rows of
 * a list, what each leaf holds: a host may keep more in a row than the list
 * does.
 */
export function isEchoOf(reported: unknown, handed: unknown): boolean {
  if (isEmpty(reported) || isEmptied(reported)) {
    return isEmpty(handed) || isEmptied(handed)
  }
  if (isRows(reported) && isRows(handed)) {
    return (
      reported.length === handed.length &&
      reported.every((row, at) =>
        Object.keys(row).every((leaf) => isEchoOf(row[leaf], handed[at][leaf]))
      )
    )
  }
  return deepEqual(reported, handed)
}

/**
 * What the host was told a field holds, by the field or by its list. A list
 * says with it whether it is still waiting for the host to answer.
 */
export type FieldReport = Readonly<{
  isWaiting?: () => boolean
  value: unknown
}>

// What each field of a form reported that the host has not handed back yet,
// oldest first, by the name the store keeps the field under. Of the form rather
// than of the field, because a list reports for the fields in its rows, and
// does before the ones in a row just added are on screen.
const unechoedByStore = new WeakMap<Store, Map<string, FieldReport[]>>()

function unechoedOf(store: Store): Map<string, FieldReport[]> {
  const known = unechoedByStore.get(store)
  if (known) {
    return known
  }
  const unechoed = new Map<string, FieldReport[]>()
  unechoedByStore.set(store, unechoed)
  return unechoed
}

/** Notes a report of a field, for a host that holds `handed` for it. */
export function noteReport(
  store: Store,
  name: string,
  report: FieldReport,
  handed: unknown
) {
  settleReports(store, name, handed)
  const unechoed = unechoedOf(store).get(name) ?? []
  rememberReport(unechoed, report)
  unechoedOf(store).set(name, unechoed)
}

function isSettled({ isWaiting, value }: FieldReport, handed: unknown) {
  const hasStoppedWaiting = isWaiting?.() === false
  return hasStoppedWaiting && isEchoOf(value, handed)
}

/**
 * Lets go of what a list said of a field once the host has answered it.
 *
 * An answer that leaves the field as it was is one the field never hears of, so
 * this is asked when the field takes another value: from then on, a host that
 * hands the earlier one back is refusing the new one, not catching up.
 */
export function settleReports(store: Store, name: string, handed: unknown) {
  const unechoed = unechoedOf(store).get(name)
  if (unechoed) {
    unechoedOf(store).set(
      name,
      unechoed.filter((report) => !isSettled(report, handed))
    )
  }
}

/**
 * Whether what the host hands a field is the echo of a report the field has
 * moved past. See `readEcho`.
 */
export function takeEcho(store: Store, name: string, handed: unknown): boolean {
  const { late, unechoed } = readEcho(
    unechoedOf(store).get(name) ?? [],
    handed,
    ({ value }, handed) => isEchoOf(value, handed)
  )
  unechoedOf(store).set(name, unechoed)
  return late
}

/** Lets go of what was noted for a name, or for anything under it. */
export function forgetReports(store: Store, target: string) {
  const unechoed = unechoedOf(store)
  for (const name of unechoed.keys()) {
    if (isUnder(name, [target])) {
      unechoed.delete(name)
    }
  }
}

/**
 * A list's rows by their stable ids, in order, and what each held. `until` is
 * what they held when the list reported others: typed in since, the host hands
 * them back with that too.
 */
export type RowsReport = Readonly<{
  items: readonly number[]
  rows: ListRows
  until?: ListRows
}>

/**
 * The reports of a list's rows the host can be handing back, oldest first, and
 * none when the rows are its own.
 *
 * As many rows is not enough to tell: one removed and one added leave the count
 * as it was, and the host may be answering something typed before both. So of
 * the reports with as many rows it is the ones with the most in common.
 */
export function findAnswered(
  unechoed: readonly RowsReport[],
  handed: ListRows,
  count: number
): RowsReport[] {
  const alike = unechoed
    .filter(({ items }) => items.length === count)
    .map((report) => ({ report, echoes: countEchoes(report, handed) }))
  const most = Math.max(...alike.map(({ echoes }) => echoes))
  return alike
    .filter(({ echoes }) => echoes === most)
    .map(({ report }) => report)
}

function countEchoes({ rows, until = rows }: RowsReport, handed: ListRows) {
  return until.reduce((total, row, at) => {
    const echoes = Object.keys(row).filter((leaf) =>
      [rows[at], row].some((held) => isEchoOf(held?.[leaf], handed[at]?.[leaf]))
    )
    return total + echoes.length
  }, 0)
}
