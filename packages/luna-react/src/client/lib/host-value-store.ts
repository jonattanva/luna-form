import { atom, type createStore, type Getter, type PrimitiveAtom } from 'jotai'
import { isList, isObject, resolveEntry, stepEntry } from '@luna-form/core'
import type { Nullable } from '@luna-form/core'
import {
  addReport,
  findAnswered,
  hear,
  isEchoOf,
  withoutMadeRows,
  type Report,
  type Told,
} from './late-echo'
import type { ValueSource } from '../../type'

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
export type HostEntry = Readonly<{
  /** The host names this field. A field it does not name reads `undefined`. */
  found: boolean
  value: unknown
}>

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
 * apply. A new box only when it says something else, so `Object.is` still
 * settles it.
 *
 * `isTold` says the value is what the form told the host, which has said nothing
 * of its own since: what it hands back is the answer. See `tellHost`.
 *
 * `isRepeated` says the host had said it before. See `repeatHost`.
 */
export type HeldHostValue = Readonly<{
  isRepeated?: boolean
  isTold?: boolean
  value: unknown
}>

type Store = ReturnType<typeof createStore>

type Node = {
  atom?: PrimitiveAtom<HeldHostValue>
  children: Map<string, Node>
  name: string
  parent?: Node
}

/** Who gave a value the host holds, and what they gave. */
type Given = Readonly<{ by: ValueSource | 'host'; value: unknown }>

type Entries = {
  // The entries whose name is a dotted path, by that name: a key of the record
  // that is literally the path wins over the walk. See `resolveEntry`.
  flat: Map<string, Node>
  // Who gave what the host was last told of each name. See `readGiven`.
  given: Map<string, Given & Pick<Report, 'field'>>
  // The record as the entries were last brought up to date with it.
  held: unknown
  root: Node
  // What the host was told and is yet to answer, by the name its record uses.
  told: Map<string, Told>
  // How many reports the host was sent.
  reportCount: number
}

const entriesByStore = new WeakMap<Store, Entries>()

// What the host's record holds for `name` right now.
function readRecord(store: Store, name: string): unknown {
  const current = store.get(hostValue)
  if (!current) {
    return MISSING
  }

  const entry = resolveEntry(name, current)
  return entry.found ? entry.value : MISSING
}

// What the host holds for `name` as it is told of it. A field in a row it has not
// got holds nothing, and a host that names it on making the row says no more.
function readHeld(store: Store, name: string): HostEntry {
  const entry = readHostEntry(readRecord(store, name))
  if (entry.found || hasRowOf(store, name)) {
    return entry
  }
  return { found: true, value: undefined }
}

// Whether the host has the row a field is in. A field in none has nothing to
// wait for.
function hasRowOf(store: Store, name: string): boolean {
  const end = name.lastIndexOf('.')
  if (end !== -1) {
    return readRecord(store, name.slice(0, end)) !== MISSING
  }
  return true
}

/**
 * What the host holds for `name`, or will once it has answered what it was told
 * of it.
 */
export function readHostValue(store: Store, name: string): HostEntry {
  return readHostEntry(readWord(entriesOf(store), store, name).value)
}

/** The same, read inside an atom, which follows it. */
export function getHostValue(
  get: Getter,
  store: Store,
  name: string
): HostEntry {
  return readHostEntry(get(hostEntryAtom(store, name)).value)
}

/**
 * Who gave what the host holds for `name`, or will once it has answered, and
 * what they gave, however the host stores it: a text somebody emptied is still
 * an empty text when the host drops the key. The host itself, when nobody else
 * is known to have given it.
 */
export function readGiven(store: Store, name: string): Given {
  const { value } = readHostValue(store, name)
  const given = entriesOf(store).given.get(name)
  if (given && isEchoOf(given.field, given.value, value)) {
    return given
  }
  return { by: 'host', value }
}

/**
 * Notes what one report tells the host, each field by the name its record has it
 * under: a row's by its position. A list's report tells it of every field in its
 * rows. What the host hands for those names from then on is its answer, until it
 * hands something it was not told.
 *
 * The one place that tells an answer from the host's own word. The entry of each
 * name says what the host was told, and goes on saying it through the answers,
 * until the host has a word of its own. See `hear`.
 *
 * `by` is who gave the values, and `isHeard` whether the host listens. One that
 * does not is told all the same, for the form to go by, and answers nothing.
 */
export function tellHost(
  store: Store,
  reports: ReadonlyArray<Report & Readonly<{ name: string }>>,
  { by, isHeard }: Readonly<{ by: Given['by']; isHeard: boolean }>
) {
  const entries = entriesOf(store)
  const { given, told } = entries
  const order = ++entries.reportCount

  for (const { name, ...report } of reports) {
    const { field, value } = report
    const handed = readHeld(store, name)
    told.set(
      name,
      addReport(told.get(name), report, { handed, isHeard, order })
    )
    // A field a row comes without was given by nobody: what the host holds there
    // from then on is its own.
    if (value !== undefined) {
      given.set(name, { by, field, value })
    } else {
      given.delete(name)
    }
    updateEntry(store, name, say(readWord(entries, store, name)))
  }
}

/**
 * Has the host say again what it holds for these names, to the fields still on
 * screen: what the form let go of without telling it is still the host's.
 */
export function repeatHost(
  store: Store,
  names: ReadonlyArray<Readonly<{ name: string }>>
) {
  for (const { name } of names) {
    updateEntry(store, name, (word) => ({ ...word, isRepeated: true }))
  }
}

// Changes what the entry of a name holds, when something on screen reads it.
function updateEntry(
  store: Store,
  name: string,
  update: (held: HeldHostValue) => HeldHostValue
) {
  const entry = findNode(entriesOf(store).root, name)?.atom
  if (entry) {
    store.set(entry, update)
  }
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
 * See `ListPathContext`.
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

  const entry = atom<HeldHostValue>(readWord(entries, store, name))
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
    set(say(readWord(entries, store, name)))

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
    given: new Map(),
    held: store.get(hostValue),
    root: { children: new Map(), name: '' },
    told: new Map(),
    reportCount: 0,
  }
  store.sub(hostValue, () => {
    const next = store.get(hostValue)
    const moved = [
      ...collect(entries.root, entries.held, next),
      ...collectFlat(entries.flat, entries.held, next),
    ]
    entries.held = next
    const answers = hearAnswers(entries.told, (name) =>
      readHostEntry(readRecord(store, name))
    )

    // A list's after the ones in its rows: a list that takes its rows from the
    // host has the last word on what they hold.
    for (const { atom: entry, name } of moved.reverse()) {
      if (entry && !answers.has(name)) {
        store.set(entry, say({ value: readRecord(store, name) }))
      }
    }
  })
  entriesByStore.set(store, entries)
  return entries
}

// What a name has to say: what the host was last told of it or, with nothing
// left to answer, what its record holds.
function readWord(entries: Entries, store: Store, name: string): HeldHostValue {
  const known = entries.told.get(name)?.known
  return known
    ? { isTold: true, value: known[known.length - 1].value }
    : { value: readRecord(store, name) }
}

// Has an entry say a word, in a new box only when it says something else.
function say(word: HeldHostValue) {
  return (held: HeldHostValue): HeldHostValue => {
    const isSaid =
      held.isTold === word.isTold && Object.is(held.value, word.value)
    return isSaid ? held : word
  }
}

// Reads what the host now hands for each name it was told of, and returns the
// ones it is answering. A list and what is in its rows are read together.
//
// A list is left out once it has answered it all, and says so: from then on the
// host has its rows where the form does.
function hearAnswers(
  told: Map<string, Told>,
  read: (name: string) => HostEntry
): Set<string> {
  const answers = new Set<string>()
  for (const names of groupByList(told)) {
    const reports = withoutMadeRows(
      [...names].map(([name, told]) => ({ handed: read(name), name, told }))
    )
    const since = findAnswered(reports)

    for (const report of reports) {
      const left = hear(report.told, report.handed, since)
      const isBehind = left !== undefined && left.known.length > 1
      const isFieldAnswer = left !== undefined && !isList(left.field)
      if (isBehind || isFieldAnswer) {
        answers.add(report.name)
      }
      if (isBehind) {
        told.set(report.name, left)
      } else {
        told.delete(report.name)
      }
    }
  }
  return answers
}

// The names the host was told of, those in the rows of a list together with it.
function groupByList(
  told: ReadonlyMap<string, Told>
): Iterable<Map<string, Told>> {
  const groups = new Map<string, Map<string, Told>>()
  for (const [name, report] of told) {
    const group = outerList(told, name) ?? name
    const known = groups.get(group) ?? new Map<string, Told>()
    groups.set(group, known.set(name, report))
  }
  return groups.values()
}

// The outermost list the host was told of that has `name` in its rows.
function outerList(
  told: ReadonlyMap<string, Told>,
  name: string
): string | undefined {
  const segments = name.split('.')
  return segments
    .map((_, at) => segments.slice(0, at).join('.'))
    .find((list) => {
      const report = told.get(list)
      return report !== undefined && isList(report.field)
    })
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

function findNode(root: Node, name: string): Node | undefined {
  let node: Node | undefined = root
  for (const segment of name.split('.')) {
    node = node?.children.get(segment)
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
