import {
  getListLeaves,
  isList,
  isRows,
  type Field,
  type List,
} from '@luna-form/core'
import type { MountedList } from './list-store'

/** A list's rows as a consumer is given them, in order. */
export type ListRows = Array<Record<string, unknown>>

type RowsShape = Pick<MountedList, 'items' | 'leafNames'>

/** The rows in what a list holds, none when it holds something else. */
export function rowsOf(value: unknown): ListRows {
  return isRows(value) ? value : []
}

// Every key a list owns in the flat value atom: its name, the row's stable id,
// the leaf's name. Built in seeding, reading, removing and assigning, which is
// three places too many for a template literal to be retyped correctly each
// time.
export function itemKey(
  listName: string,
  stableId: number,
  leafName: string
): string {
  return `${listName}.${stableId}.${leafName}`
}

/**
 * The three places a leaf can be found, declared in the order they are tried.
 *
 * They travel together because they are one thing -- where values come from --
 * and because none of them changes as `composeListValue` descends: only the
 * list being read does. Passing them as one argument is what keeps the
 * recursion from carrying the same three the whole way down.
 */
export type ValueSources = {
  /**
   * The lists on screen, by name, already read out of the store.
   *
   * The record rather than a lookup function, on purpose: reading the atom per
   * leaf instead of once per call cost more than everything else here put
   * together (46.59us against 13.80us for ten groups of five rules). Reading
   * it once is also no less correct -- this traversal is synchronous, so there
   * is no point at which the registry could change underneath it.
   */
  mounted: Record<string, RowsShape>

  /** The flat value atom, keyed by stable id. */
  values: Record<string, unknown>

  /**
   * What the host holds, by the name its record uses: a row's position. Left
   * out by who asks only for what is on screen.
   */
  readHost?: (path: string) => unknown
}

/**
 * What one leaf of one row is worth.
 *
 * The three places `ValueSources` names are tried in the order it declares
 * them, one `return` each, and the order is the point:
 *
 * 1. A list mounted under that name. It is the only thing that knows which of
 *    its rows are live and in what order, so it is asked first even when the
 *    atom holds something there -- what the atom holds is the value the
 *    document was loaded with, seeded once at mount, and the list has been
 *    edited since.
 * 2. The atom, keyed by stable id. Where edited and seeded leaves live, and
 *    where a nested list that is currently collapsed -- unmounted, so unable
 *    to answer for itself -- is still readable as its seeded value.
 * 3. The host. A leaf the atom has nothing for has never been on screen --
 *    hidden, or in a collapsed row, and brought by a later definition -- or
 *    was taken out since, which the host was told. Either way the host holds
 *    what it is worth.
 *
 * Returning `undefined` is an answer and not a failure: a leaf nobody has
 * filled in is worth `undefined`, and `composeListValue` writes it down.
 *
 * @param key - The leaf's full path, `<list>.<stableId>.<leaf>`.
 * @param path - The same by position, as the host's record has it.
 */
function readLeaf(key: string, path: string, sources: ValueSources): unknown {
  const { mounted, readHost, values } = sources

  const nested = mounted[key]
  if (nested) {
    return composeListValue({ name: key, path }, nested, sources)
  }

  const stored = values[key]
  return stored !== undefined ? stored : readHost?.(path)
}

/**
 * Reads a list back out of the flat value atom, as the rows a consumer is
 * given. Where each leaf comes from is `readLeaf`; the two recurse into each
 * other, so a list nested two deep reads back the same way.
 *
 * Every leaf is written down, including the ones worth `undefined`. That is
 * the shape `toListValue` normalises an incoming assignment to before
 * comparing, and a row that spelled out only the leaves it had would compare
 * unequal to an identical row already stored.
 *
 * @param list - The list's `name`, already carrying its ancestors' stable ids
 *   (`rules.0.rule`), which is what makes the keys unambiguous, and its `path`,
 *   which is the same by position.
 */
export function composeListValue(
  list: Readonly<{ name: string; path: string }>,
  { items, leafNames }: RowsShape,
  sources: ValueSources
): ListRows {
  return items.map((stableId, at) => {
    const item: Record<string, unknown> = {}

    for (const name of leafNames) {
      item[name] = readLeaf(
        itemKey(list.name, stableId, name),
        itemKey(list.path, at, name),
        sources
      )
    }

    return item
  })
}

/** A list's rows by their stable ids, in order, and what each holds. */
export type Rows = Readonly<{
  items: number[]
  rows: ListRows
}>

/** A name the host's record has a field of a row under, and what it holds. */
export type RowEntry = Readonly<{
  field: Field | List
  // No row is left at that position.
  isGone: boolean
  // Another row is at that position now.
  isMoved: boolean
  name: string
  value: unknown
}>

/**
 * Every name the host's record can have a field of these rows under, down
 * through the lists inside them, with what it holds after a change.
 *
 * A consumer that keeps each report in one record -- the way the docs suggest
 * keeping values -- holds a row's leaves there twice: inside the list's array,
 * and under their own positional names, `items.0.value`, from the reports the
 * leaves made as they were typed in. Removing a row moves every row after it
 * up one position; assigning rows rewrites what every position holds. The
 * array is reported again either way, but the names would go on holding what
 * the rows used to hold, and `resolveEntry` tries a flat name before the path
 * into the array: the next row to read one of them gets a row that is gone.
 *
 * @param path - The list's positional name, as the consumer addresses it.
 */
export function rowEntries(
  list: List,
  path: string,
  previous: Rows,
  next: Rows
): RowEntry[] {
  const leaves = getListLeaves(list.fields)
  const length = Math.max(previous.rows.length, next.rows.length)

  return Array.from({ length }, (_, at) => at).flatMap((at) =>
    leaves.flatMap((field): RowEntry[] => {
      const name = itemKey(path, at, field.name)
      const before = rowsOf(previous.rows[at]?.[field.name])
      const value = next.rows[at]?.[field.name]
      const entry = {
        field,
        isGone: at >= next.rows.length,
        isMoved: previous.items[at] !== next.items[at],
        name,
        value,
      }
      if (isList(field)) {
        // The rows of a list inside a row have no ids here: they moved if the
        // row did.
        const inner = rowEntries(
          field,
          name,
          {
            items: before.map((_, at) => (entry.isMoved ? -1 : at)),
            rows: before,
          },
          { items: rowsOf(value).map((_, at) => at), rows: rowsOf(value) }
        )
        return [entry, ...inner]
      }
      return [entry]
    })
  )
}
