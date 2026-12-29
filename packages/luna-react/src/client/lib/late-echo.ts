import { deepEqual } from 'fast-equals'
import {
  getListLeaves,
  holdValue,
  isEmptied,
  isEmpty,
  isList,
  type Field,
  type List,
} from '@luna-form/core'
import { rowsOf, type ListRows } from './compose-list-value'
import type { HostEntry } from './host-value-store'

/**
 * How many things the host was told of a field are remembered while it answers
 * none. A host that takes reports and never hands them back would otherwise
 * grow the list for as long as the user goes on.
 */
const MAX_TOLD = 64

/**
 * Something the host can hand of a field with nothing new in it: what it was
 * told, or what it held before it was told anything. `order` is its place among
 * everything the host was told, 0 for what it held before.
 */
type Known = HostEntry &
  Readonly<{
    // Only the very same is it: anything else, a copy of it included, is the
    // host's own word.
    isExact: boolean
    order: number
  }>

/**
 * Where the host is with a field, first, and what it was told of it since and is
 * yet to answer, in order.
 */
export type Told = Readonly<{
  field: Field | List
  // Whether the host hears what it is told. One that does not answers nothing.
  isHeard: boolean
  known: readonly Known[]
}>

/** What the host hands for a name, and what it was told of it. */
export type Handed = Readonly<{
  handed: HostEntry
  name: string
  told: Told
}>

/** Something the host is told: what a field holds from now on. */
export type Report = Readonly<{
  field: Field | List
  // Another row took the name, so what the host still holds there is not about
  // this one.
  isMoved?: boolean
  value: unknown
}>

/**
 * Whether what the host hands is what it was told. A blank comes back the way
 * the host stores one: an empty text, `null`, or no value at all. Of a list, how
 * many rows it has: what they hold is told of their own fields.
 */
export function isEchoOf(field: Field | List, told: unknown, handed: unknown) {
  if (isList(field)) {
    return countRows(told) === countRows(handed)
  }
  const [value, other] = [told, handed].map((held) => holdValue(field, held))
  const isBlank = isEmpty(value) || isEmptied(value)
  return isBlank ? isEmpty(other) || isEmptied(other) : deepEqual(value, other)
}

// A host told of the third row first has the two above it too, with nothing in
// them.
function countRows(value: unknown): number {
  return Array.isArray(value) ? value.length : 0
}

/**
 * Whether the rows a host hands are the ones a list had. See `isEchoOf`. A field
 * left on its default is one the host was never told of.
 */
export function isSameRows(
  list: List,
  rows: ListRows,
  handed: ListRows
): boolean {
  const leaves = getListLeaves(list.fields)
  return (
    rows.length === handed.length &&
    rows.every((row, at) =>
      leaves.every((leaf) => {
        const [value, other] = [row[leaf.name], handed[at][leaf.name]]
        if (isList(leaf)) {
          return isSameRows(leaf, rowsOf(value), rowsOf(other))
        }
        const isDefault = deepEqual(value, holdValue(leaf, leaf.defaultValue))
        return (
          isEchoOf(leaf, value, other) ||
          (isDefault && isEchoOf(leaf, undefined, other))
        )
      })
    )
  )
}

/**
 * Adds something the host is told, `handed` being what it holds by then.
 *
 * A host that has not answered hands that again, the very same. A list comes in
 * a new array each time, and a row that moved is under a name that had another
 * row's value, so of those a copy is no news either.
 */
export function addReport(
  told: Told | undefined,
  { field, isMoved = false, value }: Report,
  {
    handed,
    isHeard,
    order,
  }: Readonly<{ handed: HostEntry; isHeard: boolean; order: number }>
): Told {
  const isExact = !isMoved && !isList(field)
  const [had, ...since] = told?.known ?? []
  const isHeld = had !== undefined && isAt({ field, isHeard }, had, handed)
  const next = [
    isHeld ? had : { ...handed, isExact, order: 0 },
    ...since,
    { found: true, isExact: false, order, value },
  ]
  if (next.length > MAX_TOLD) {
    next.splice(1, 1)
  }
  return { field, isHeard, known: next }
}

function isAt(
  { field, isHeard }: Omit<Told, 'known'>,
  known: Known,
  handed: HostEntry
): boolean {
  // Naming a field for the first time says something of it, if only that it
  // holds nothing. Naming it no more does not.
  const isNamed = handed.found && !known.found

  if (isHeard && known.isExact) {
    return Object.is(known.value, handed.value) && !isNamed
  }
  if (isHeard) {
    return isEchoOf(field, known.value, handed.value)
  }

  // A host that hears nothing has only what it held to hand again, and can
  // write it anew each time it renders the form.
  const isHeld = known.order === 0
  return isHeld && deepEqual(known.value, handed.value) && !isNamed
}

// Where the host is among what it can hand of a field: the oldest it can be,
// and not before `since` when there is one after it. -1 when what it hands is
// its own word.
function findPlace(told: Told, handed: HostEntry, since: number): number {
  const { known } = told
  const at = known.findIndex((entry, at) => {
    const until = known[at + 1]?.order ?? Infinity
    return until > since && isAt(told, entry, handed)
  })
  return at !== -1 ? at : known.findIndex((entry) => isAt(told, entry, handed))
}

/**
 * The same, with each list as the host had it when all that is new in it are
 * rows the host has only made to hold what it was told of a field.
 *
 * A list shows blank rows its host has not got, and one that keeps lists whole
 * makes a row as it is told of a field in it. That says nothing of how many rows
 * the list has by now.
 */
export function withoutMadeRows(reports: readonly Handed[]): Handed[] {
  return reports.map((report) =>
    hasMadeRows(report, reports)
      ? { ...report, handed: report.told.known[0] }
      : report
  )
}

// Whether the last row the host hands is there for a field it was told of after
// what it had of the list and before the next thing it was told of the list.
function hasMadeRows(
  { handed, name, told: { field, known } }: Handed,
  reports: readonly Handed[]
): boolean {
  const [had, next] = known
  const count = countRows(handed.value)
  const isLonger = isList(field) && count > countRows(had.value)
  if (isLonger) {
    const lastRow = `${name}.${count - 1}.`
    const inLastRow = reports.filter(({ name }) => name.startsWith(lastRow))
    return inLastRow.some(({ handed, told }) => {
      const order = told.known[findPlace(told, handed, 0)]?.order ?? 0
      return order > had.order && order < next.order
    })
  }
  return false
}

/**
 * How far the host has answered, read from everything it was told of a list and
 * of the fields in its rows, in order. One of them can be handed the same at
 * several points, as a list is after a row is removed and another added; the
 * rest say which it is.
 */
export function findAnswered(
  reports: ReadonlyArray<Pick<Handed, 'handed' | 'told'>>
): number {
  let since = 0
  for (;;) {
    const latest = reports.reduce((latest, { handed, told }) => {
      const place = told.known[findPlace(told, handed, since)]
      return Math.max(latest, place?.order ?? 0)
    }, since)
    if (latest === since) {
      return since
    }
    since = latest
  }
}

/**
 * Reads what the host hands against what it was told, and gives back what it is
 * still to answer. `undefined` when it is no answer but the host's own word.
 *
 * A controlled host hands reports back in the order they were made, and how
 * soon depends on the host. So anything it was told and hands now is the host
 * catching up, and anything else is its own: a value never reported, or one
 * reported before the host last caught up, which is what an undo hands back.
 *
 * The oldest match is the one taken: told `a`, ``, `a`, the first `a` it hands
 * is the first. `since` is how far it is known to have answered. See
 * `findAnswered`.
 */
export function hear(
  told: Told,
  handed: HostEntry,
  since = 0
): Told | undefined {
  const place = findPlace(told, handed, since)
  return place !== -1 ? { ...told, known: told.known.slice(place) } : undefined
}
