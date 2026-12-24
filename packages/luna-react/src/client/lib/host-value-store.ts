import { atom, type createStore, type PrimitiveAtom } from 'jotai'
import { isObject, resolveEntry, stepEntry } from '@luna-form/core'
import type { Nullable } from '@luna-form/core'

/**
 * The value the host holds, as one entry rather than as a record every field
 * has to be handed.
 *
 * Prop-drilling the whole record meant every field's props changed whenever
 * any field's value did, so a keystroke re-rendered the form end to end and
 * nothing downstream could be memoized. Here the record lands once and each
 * field subscribes to its own key.
 */
const hostValue = atom<Nullable<Record<string, unknown>>>(null)

export const hostValueAtom = hostValue

/**
 * Says a path is not in the record at all, which is a different answer from a
 * path holding nothing -- a host is free to carry an empty value on purpose,
 * and `useValue` treats the two differently. See `resolveEntry`.
 *
 * A sentinel rather than the `{ found, value }` pair `resolveEntry` returns: a
 * fresh object on every write would be a new value to every subscriber, so
 * every field would re-render. What an entry holds has to be something
 * `Object.is` can settle.
 */
const MISSING = Symbol('host-value-missing')

/** What the host says about one field, with the sentinel already read. */
export type HostEntry = {
  /** The host names this field. A field it does not name reads `undefined`. */
  found: boolean
  value: unknown
}

export function readHostEntry(entry: unknown): HostEntry {
  return entry === MISSING
    ? { found: false, value: undefined }
    : { found: true, value: entry }
}

/**
 * What an entry's atom holds: the value under its name, or the sentinel.
 *
 * Boxed, so a value the host hands over that is a function is held as a value:
 * jotai would take one as the atom's read and call it, or as an update to
 * apply. A new box only when the value changed, so `Object.is` still settles
 * it.
 */
export type HeldHostValue = Readonly<{ value: unknown }>

/** What is read for a field in a row the host's record does not have. */
export const NO_ROW: HeldHostValue = { value: MISSING }

type Store = ReturnType<typeof createStore>

type Node = {
  atom?: PrimitiveAtom<HeldHostValue>
  children: Map<string, Node>
  name: string
  parent?: Node
}

type Entries = {
  // The entries whose name is a dotted path, by that name: a key of the record
  // that is literally the path wins over the walk. See `resolveEntry`.
  flat: Map<string, Node>
  // The record as the entries were last brought up to date with it.
  held: unknown
  root: Node
}

const entriesByStore = new WeakMap<Store, Entries>()

/** What the host's record holds for `name` right now, read in the store. */
export function readHostValue(store: Store, name: string): unknown {
  const current = store.get(hostValue)
  if (!current) {
    return MISSING
  }

  const entry = resolveEntry(name, current)
  return entry.found ? entry.value : MISSING
}

/**
 * One field's entry in the host's record: an atom of its own, which a write of
 * the host sets only when the part of the record under its name changed.
 *
 * Every field used to derive its entry from the whole record, so each write --
 * a controlled host hands its record back on every keystroke -- made every
 * field on the form work its entry out again, a cost that grew with the size
 * of the form. Jotai's own advice for a large object read in parts is the same:
 * an atom for each part.
 *
 * Keyed by the name the record actually uses -- the POSITIONAL one. A leaf
 * inside a list is named after its row's stable id, and the two diverge the
 * moment a non-tail row is removed, so the caller translates before it asks.
 * See `HostPathContext`.
 *
 * One per name and store, so two readers of a name share it, and let go when
 * its last reader unmounts: kept for the life of the page instead, ten
 * definitions of ten fields left 110 of them behind.
 */
export function hostEntryAtom(
  store: Store,
  name: string
): PrimitiveAtom<HeldHostValue> {
  const entries = entriesOf(store)
  const known = nodeAt(entries.root, name).atom
  if (known) {
    return known
  }

  const entry = atom<HeldHostValue>({ value: readHostValue(store, name) })
  entry.onMount = (set) => {
    // Looked up again rather than kept: a name a row gives up and another row
    // takes in the same commit is let go and taken again, and letting go may
    // have pruned the node it had.
    const node = nodeAt(entries.root, name)
    node.atom = entry
    if (name.includes('.')) {
      entries.flat.set(name, node)
    }
    // The host may have written while nothing read this entry.
    hold(set, readHostValue(store, name))

    return () => {
      if (node.atom !== entry) {
        return
      }
      node.atom = undefined
      entries.flat.delete(name)
      prune(node)
    }
  }
  nodeAt(entries.root, name).atom = entry
  return entry
}

// The entries of one store, brought up to date on every write of the host by
// walking only the branches of the record that changed.
function entriesOf(store: Store): Entries {
  const known = entriesByStore.get(store)
  if (known) {
    return known
  }

  const entries: Entries = {
    flat: new Map(),
    held: store.get(hostValue),
    root: { children: new Map(), name: '' },
  }
  store.sub(hostValue, () => {
    const next = store.get(hostValue)
    const moved = [
      ...collect(entries.root, entries.held, next),
      ...collectFlat(entries.flat, entries.held, next),
    ]
    entries.held = next
    for (const node of moved) {
      const { atom: entry } = node
      if (entry) {
        hold(
          (update) => store.set(entry, update),
          readHostValue(store, node.name)
        )
      }
    }
  })
  entriesByStore.set(store, entries)
  return entries
}

// Puts `value` in an entry, in a new box only when it is not what the entry
// already holds.
function hold(
  set: (update: (held: HeldHostValue) => HeldHostValue) => void,
  value: unknown
) {
  set((held) => (Object.is(held.value, value) ? held : { value }))
}

function nodeAt(root: Node, name: string): Node {
  let node = root
  for (const segment of name.split('.')) {
    let child = node.children.get(segment)
    if (!child) {
      const name = node === root ? segment : `${node.name}.${segment}`
      child = { children: new Map(), name, parent: node }
      node.children.set(segment, child)
    }
    node = child
  }
  return node
}

function prune(node: Node) {
  let current = node
  while (current.parent && !current.atom && current.children.size === 0) {
    const segment = current.name.slice(current.name.lastIndexOf('.') + 1)
    current.parent.children.delete(segment)
    current = current.parent
  }
}

function at(value: unknown, key: string): unknown {
  const entry = stepEntry(value, key)
  return entry.found ? entry.value : MISSING
}

// Every entry under a part of the record that is not what it was, a list's
// before the ones in its rows. A part that is the same value is skipped whole,
// which is what keeps a write that touches one key from walking the rest.
function collect(node: Node, previous: unknown, next: unknown): Node[] {
  if (Object.is(previous, next)) {
    return []
  }
  const moved = node.atom ? [node] : []
  node.children.forEach((child, segment) => {
    moved.push(...collect(child, at(previous, segment), at(next, segment)))
  })
  return moved
}

// Every entry whose own name, as a key of the record, changed what it holds.
function collectFlat(
  flat: ReadonlyMap<string, Node>,
  previous: unknown,
  next: unknown
): Node[] {
  if (flat.size === 0) {
    return []
  }
  const moved: Node[] = []
  for (const key of new Set([...keysOf(previous), ...keysOf(next)])) {
    const node = flat.get(key)
    if (node?.atom && !Object.is(at(previous, key), at(next, key))) {
      moved.push(node)
    }
  }
  return moved
}

function keysOf(value: unknown): string[] {
  if (!isObject(value)) {
    return []
  }
  return Object.keys(value)
}
