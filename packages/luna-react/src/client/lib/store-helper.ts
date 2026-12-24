import {
  atom,
  type createStore,
  type PrimitiveAtom,
  type WritableAtom,
} from 'jotai'
import { deepEqual } from 'fast-equals'
import { hasOwn } from '@luna-form/core'

export function omitKey<T extends Record<string, unknown>>(
  obj: T,
  key: string
): T {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [key]: _removed, ...rest } = obj
  return rest as T
}

// Whether a key is one of the targets or lies under one. A group or a list
// keeps nothing under its own name -- its values are flat `target.<leaf>` keys,
// a list inside a list one level further down -- so a target that takes
// everything it holds takes every key its name is a prefix of.
export function isUnder(key: string, targets: readonly string[]): boolean {
  return targets.some((target) => {
    return key === target || key.startsWith(`${target}.`)
  })
}

// The record without any key under the targets. The same record when there is
// none, so a write of it is no change to anyone reading it.
export function omitUnder<T>(
  record: Record<string, T>,
  targets: readonly string[]
): Record<string, T> {
  const keys = Object.keys(record).filter((key) => isUnder(key, targets))
  if (keys.length === 0) {
    return record
  }
  return keys.reduce((next, key) => omitKey(next, key), record)
}

// One entry of the record, as an atom of its own, derived from the whole of it.
//
// For a component that only writes the entry, in `useEntryAtom`: a reader takes
// the shared entry of `createAtomStore` instead, because every write of the
// record works a derived entry out again, whatever name it wrote. It holds no
// state -- it reads and writes `base[name]` -- so two of them for one name are
// two views of one record and they agree.
export function createEntryAtom<T>(
  base: PrimitiveAtom<Record<string, T>>,
  name: string
) {
  return atom(
    (get) => (get(base)[name] as T | undefined) ?? undefined,
    (get, set, next: T | undefined) => {
      const current = get(base)

      if (next !== undefined && next !== null) {
        if (!deepEqual(current[name], next)) {
          set(base, { ...current, [name]: next })
        }
      } else if (name in current) {
        set(base, omitKey(current, name))
      }
    }
  )
}

// The same, for a record every field writes into about *other* fields: what
// this one is owed, merged, and a write addressed to whoever it is for.
//
// A `source` change event is the case. Several fields can point at the same
// target, so a target's entry is keyed by whoever contributed it and what the
// target reads is the merge of them all. Reading and writing go by different
// names, which is why this is not `createEntryAtom` over a nested record.
export function createContributionAtom<T>(
  base: PrimitiveAtom<Record<string, Record<string, T>>>,
  name: string,
  options: Readonly<{
    merge: (values: T[]) => T | undefined
    validateTarget: (target: string) => boolean
  }>
) {
  const { merge, validateTarget } = options

  return atom(
    (get) => {
      const contributions = get(base)[name]
      return contributions ? merge(Object.values(contributions)) : undefined
    },
    (get, set, target: string, value: T | undefined) => {
      if (!validateTarget(target)) {
        return
      }

      const current = get(base)
      const contributions = { ...(current[target] ?? {}) }

      if (value !== undefined && value !== null) {
        if (!deepEqual(contributions[name], value)) {
          contributions[name] = value
          set(base, { ...current, [target]: contributions })
        }
        return
      }

      if (!(name in contributions)) {
        return
      }

      delete contributions[name]
      set(
        base,
        Object.keys(contributions).length === 0
          ? omitKey(current, target)
          : { ...current, [target]: contributions }
      )
    }
  )
}

function createClearAtom<T>(baseAtom: PrimitiveAtom<Record<string, T>>) {
  return atom(null, (get, set, names: string[]) => {
    const current = get(baseAtom)
    const next = { ...current }
    let hasChanges = false

    for (const name of names) {
      if (name in next) {
        delete next[name]
        hasChanges = true
      }
    }

    if (hasChanges) {
      set(baseAtom, next)
    }
  })
}

function createBulkReportAtom<T>(baseAtom: PrimitiveAtom<Record<string, T>>) {
  return atom(null, (get, set, newValue: Record<string, T>) => {
    const current = get(baseAtom)

    if (!deepEqual(current, newValue)) {
      set(baseAtom, newValue)
    }
  })
}

export function createNestedClearAtom<TInner>(
  baseAtom: PrimitiveAtom<Record<string, Record<string, TInner>>>
) {
  return atom(null, (get, set, contributorNames: string[]) => {
    const current = get(baseAtom)
    const next = { ...current }
    let hasChanges = false

    for (const name of contributorNames) {
      if (name in next) {
        delete next[name]
        hasChanges = true
      }
    }

    for (const target in next) {
      const targetContributions = { ...next[target] }
      let targetChanged = false

      for (const contributorName of contributorNames) {
        if (contributorName in targetContributions) {
          delete targetContributions[contributorName]
          targetChanged = true
          hasChanges = true
        }
      }

      if (targetChanged) {
        if (Object.keys(targetContributions).length === 0) {
          delete next[target]
        } else {
          next[target] = targetContributions
        }
      }
    }

    if (hasChanges) {
      set(baseAtom, next)
    }
  })
}

// The record itself, and the ways the form writes the whole of it. One entry
// of it is `useEntryAtom`, made by the component that reads it.
export function createAtomStore<T>(initialValue: Record<string, T> = {}) {
  const baseAtom = atom<Record<string, T>>(initialValue)

  return {
    atom: baseAtom,
    entry: createEntries(baseAtom),
    clear: createClearAtom(baseAtom),
    bulkReport: createBulkReportAtom(baseAtom),
  }
}

type Store = ReturnType<typeof createStore>

type EntryAtom<T> = WritableAtom<
  NonNullable<T> | undefined,
  [T | undefined],
  void
>

export type EntryAtomOf<T> = (store: Store, name: string) => EntryAtom<T>

type Entry<T> = {
  atom: EntryAtom<T>
  // Boxed, so a value that is a function is held as a value: jotai would take
  // one as the atom's read, or as an update to apply.
  box: PrimitiveAtom<Readonly<{ value: T | undefined }>>
}

// What the record holds under `name` itself, and nothing it inherits: a field
// named `toString` holds nothing until it is written.
export function ownEntry<T>(record: Readonly<Record<string, T>>, name: string) {
  return hasOwn(record, name) ? record[name] : undefined
}

// One entry of the record per name and form, shared by its readers and let go
// with the last of them.
//
// Every reader used to derive its entry from the whole record, so each write --
// a keystroke writes the value of the field typed in -- made every field on the
// form work its entry out again, a cost that grew with the form. Here a write
// of the record sets only the entries whose value changed, which is what
// Jotai advises for a large object read in parts: an atom for each part.
//
// Made by the store's first reader of a name and kept for the next ones, so two
// readers of one name, such as a field and its description, read one entry.
// Written through the record, which a write of the entry goes to: the entry
// takes the new value as that write ends, so an atom that writes the record
// cannot read an entry back in the same write.
function createEntries<T>(
  base: PrimitiveAtom<Record<string, T>>
): EntryAtomOf<T> {
  const byStore = new WeakMap<Store, Map<string, Entry<T>>>()

  function entriesOf(store: Store) {
    const known = byStore.get(store)
    if (known) {
      return known
    }
    const entries = new Map<string, Entry<T>>()
    let held = store.get(base)
    store.sub(base, () => {
      const previous = held
      const next = store.get(base)
      held = next
      entries.forEach((entry, name) => {
        const value = ownEntry(next, name)
        if (!Object.is(ownEntry(previous, name), value)) {
          store.set(entry.box, { value })
        }
      })
    })
    byStore.set(store, entries)
    return entries
  }

  return (store, name) => {
    const entries = entriesOf(store)
    const known = entries.get(name)
    if (known) {
      return known.atom
    }
    const box = atom({ value: ownEntry(store.get(base), name) })
    const write = createEntryAtom(base, name)
    const entry: Entry<T> = {
      atom: atom(
        (get) => get(box).value ?? undefined,
        (_get, set, next: T | undefined) => set(write, next)
      ),
      box,
    }
    box.onMount = (set) => {
      entries.set(name, entry)
      const value = ownEntry(store.get(base), name)
      set((held) => (Object.is(held.value, value) ? held : { value }))
      return () => {
        if (entries.get(name) === entry) {
          entries.delete(name)
        }
      }
    }
    entries.set(name, entry)
    return entry.atom
  }
}
