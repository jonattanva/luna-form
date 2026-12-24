import { deepEqual } from 'fast-equals'
import {
  getInitialList,
  getListBounds,
  getListLeaves,
  holdValue,
  isEmptied,
  isList,
  isUnanswered,
  isValidValue,
  keepsValue,
  normalizeListRows,
  resolveEntry,
  type Field,
  type List,
} from '@luna-form/core'
import { atom, useAtom, useSetAtom, useStore } from 'jotai'
import {
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  composeListValue,
  itemKey,
  positionalEntries,
  rowEntries,
} from '../lib/compose-list-value'
import {
  HostPathContext,
  ListPathContext,
  ReadHandedContext,
  type HostPath,
  type ReadHanded,
  type TranslateListPath,
} from '../context/list-path-context'
import {
  heldListRowsAtom,
  mountedListsAtom,
  pendingListRowsAtom,
  pendingListRowsEntryAtom,
  type PendingRows,
} from '../lib/list-store'
import { useKeepsValue } from '../context/keep-value-context'
import {
  forgetReports,
  noteReport,
  settleReports,
  type RowsReport,
} from '../lib/late-echo'
import { FieldHandlesContext } from './use-apply'
import { useEntryAtom, useSharedEntryAtom } from './use-entry-atom'
import { getHostEntry, readFieldEntry, readRowEntry } from './use-host-entry'
import { useHostRows } from './use-host-rows'
import { useLatest } from './use-latest'
import {
  ruleCauseAtom,
  touchAtom,
  valueAtom,
  writtenAtom,
} from '../lib/value-store'
import { isUnder, omitUnder, ownEntry } from '../lib/store-helper'
import type {
  RuleChain,
  ValueCause,
  ValueChange,
  ValueOrigin,
} from '../../type'

// Rows rewritten from `from` on: what they held, and what they hold now.
type RowsRewrite = Readonly<{
  from: number
  next: RowsReport
  previous: RowsReport
}>

// The rows that outlived an assignment, and the form's values before and after
// it.
type SurvivorValues = Readonly<{
  next: Readonly<Record<string, unknown>>
  previous: Readonly<Record<string, unknown>>
  survivors: readonly number[]
}>

// What a field of an assigned row holds: what the row gives it. Given nothing,
// it starts from its default, as in a row added by hand, or stays as it was
// when somebody emptied it (`held`).
function assignedValue(leaf: Field | List, given: unknown, held: unknown) {
  if (isList(leaf) || !isUnanswered(leaf, given)) {
    return given
  }
  if (isEmptied(held)) {
    return held
  }
  return isValidValue(leaf.defaultValue) ? leaf.defaultValue : given
}

// The name of what a row of `list` holds, with the row's position in `items`
// instead of its id, or none when it is not among them.
function placeRow(name: string, list: string, items: readonly number[]) {
  const prefix = `${list}.`
  if (!name.startsWith(prefix)) {
    return name
  }

  const [segment, ...rest] = name.slice(prefix.length).split('.')
  const id = Number(segment)
  if (!Number.isInteger(id)) {
    return name
  }

  const position = items.indexOf(id)
  return position === -1 ? undefined : [list, position, ...rest].join('.')
}

export function useFieldList(
  field: List,
  onValueChange?: (input: ValueChange) => void
) {
  const { min, max } = getListBounds(field)

  const store = useStore()
  const parentHostPath = use(HostPathContext)

  // The rows this list held the last time it was on screen, if what they held
  // is still in the value atom. See `heldListRowsAtom`. A list that resumes is
  // already there -- its rows, and the rows of every list inside them, under
  // the same stable ids -- so it starts from there and from nothing else: the
  // host may not have caught up with what has been edited since.
  const [resumed] = useState(() => {
    const held = store.get(heldListRowsAtom)[field.name]
    return held ? [...held] : undefined
  })

  // Any other opens with the rows the host has for it by then, which are not
  // the ones the form opened with when a rule shows the list again.
  const [opened] = useState<unknown[]>(() => {
    const { value } = readFieldEntry(store, parentHostPath, field.name)
    return !resumed && Array.isArray(value) ? value.slice(0, max) : []
  })

  const [items, setItems] = useState<number[]>(
    () => resumed ?? getInitialList(field, { [field.name]: opened })
  )

  // The rows the last commit left, written from a layout effect rather than
  // while rendering: a render React throws away never becomes this list's idea
  // of what it is holding. See `useLatest`.
  //
  // Everything that reads it runs after that commit -- the handlers that add
  // and remove, the Effect Event that applies an assignment, and the hand-off
  // on the way out. That last one is why the mirror exists at all: it must read
  // the rows without depending on them, or its effect would run on every row
  // added instead of only on the way out.
  const itemsRef = useLatest(items)

  // After the last id handed out, not after the row count: a list that resumes
  // can hold ids with gaps where rows were removed, and a new row given one of
  // those would turn up holding a removed row's values.
  const nextId = useRef(items.reduce((next, id) => Math.max(next, id + 1), 0))

  const setValues = useSetAtom(valueAtom)
  const touch = useSetAtom(touchAtom)
  const setPendingListRows = useSetAtom(pendingListRowsAtom)
  const setHeldRows = useSetAtom(heldListRowsAtom)
  const setWritten = useSetAtom(writtenAtom)

  // The consumer's callback as the last commit left it, so `addItem` and
  // `handleRemove` keep their identity while still reporting to whoever is
  // listening now.
  const onValueChangeRef = useLatest(onValueChange)

  // A row's leaves, columns walked through, computed once per field. Kept as
  // the definitions rather than only the names because assigning has to tell a
  // leaf that is a list from one that is a value, and the names alone cannot.
  const leaves = useMemo(() => getListLeaves(field.fields), [field.fields])

  // The keys a row owns in the flat value store, which is all seeding, reading
  // and removing need, and what is published to the registry for a list above
  // to read this one back out.
  const leafNames = useMemo(() => leaves.map((leaf) => leaf.name), [leaves])

  // Translate consumer-facing paths from this list's stable id to the item's
  // current array position, then delegate the rest to the parent list (nested
  // lists compose: each level rewrites its own segment). The internal naming
  // (atom keys, schemas, errors) stays keyed by stable id — the name emitted to
  // the consumer and the `name` a control carries are positional, matching the
  // positional value array.
  //
  // `items` itself and not the mirror, because this one is read while
  // rendering. So the identity changes when the positions do, which is exactly
  // when a consumer has to render again, and holds still for everything else: a
  // keystroke inside a row never touches it.
  const parentTranslate = use(ListPathContext)
  const translatePath = useCallback<TranslateListPath>(
    (name) => parentTranslate(placeRow(name, field.name, items) ?? name),
    [field.name, items, parentTranslate]
  )

  // The rows the host's record holds, which `useHostRows` keeps up to date, and
  // the name it has a row's field under.
  const [heldItemsAtom] = useState(() => atom<readonly number[]>(items))
  const hostPath = useCallback<HostPath>(
    (get, name) => {
      const placed = placeRow(name, field.name, get(heldItemsAtom))
      return placed === undefined ? undefined : parentHostPath(get, placed)
    },
    [field.name, heldItemsAtom, parentHostPath]
  )

  // What the fields of the opening rows hold is only in the host's record until
  // `seedRows` puts it in the store, and the header of a row reads it there.
  // Not after that: a rule that hides a field takes its value out of the store,
  // and the record can go on holding it.
  //
  // What a row carries besides its fields never reaches the store. It is what
  // the host says now or, once the host lost it, what it said as the list
  // opened: the rows a list reports hold their fields and nothing else.
  const [isSeededAtom] = useState(() => atom(resumed !== undefined))
  const readAbove = use(ReadHandedContext)
  const readHanded = useCallback<ReadHanded>(
    (get, name) => {
      if (!isUnder(name, [field.name])) {
        return readAbove(get, name)
      }

      const path = name.slice(field.name.length + 1)
      const row = path.split('.', 1)[0]
      const isField = isUnder(
        path,
        leafNames.map((leaf) => `${row}.${leaf}`)
      )
      if (isField && get(isSeededAtom)) {
        return undefined
      }

      const entry = readRowEntry(getHostEntry(get, store, hostPath, name))
      return entry.found ? entry.value : resolveEntry(path, opened).value
    },
    [field.name, hostPath, isSeededAtom, leafNames, opened, readAbove, store]
  )

  const computeListValue = useCallback(
    (currentItems: readonly number[], values: Record<string, unknown>) => {
      // Where a leaf's value comes from, and why it is looked for in that
      // order, is `composeListValue` — a list holding a list is the case that
      // makes the order matter, and it can only be answered from the registry,
      // which is why the reading lives outside this hook.
      return composeListValue(
        field.name,
        { hostPath, items: currentItems, leafNames },
        {
          mounted: store.get(mountedListsAtom),
          readHost: (path, name) => readFieldEntry(store, path, name).value,
          values,
        }
      )
    },
    [field.name, hostPath, leafNames, store]
  )

  const {
    count: hostCount,
    isBehind,
    noteRows,
    path: hostName,
    readRows: readHostRows,
    takeRows,
  } = useHostRows(field.name, items, {
    heldItemsAtom,
    isHeard: onValueChange !== undefined,
    max,
    min,
    readOwn: (own) => computeListValue(own, store.get(valueAtom)),
  })

  // The same translation as the last commit left it, for the handlers below.
  // They run after that commit -- a click, the effect that applies an
  // assignment -- so this is the translation they would have read anyway, and
  // reading it here is what lets them keep one identity while rows come and go.
  // Closing over `translatePath` itself rebuilt `handleRemove` with every row
  // added or removed, and every row is memoized on it: the whole list rendered
  // again, rows that had not moved included.
  const translatePathRef = useLatest(translatePath)

  // Puts what the opening rows hold in the form, for the fields that will not do
  // it themselves: one hidden from the start is not on screen, so nothing else
  // reads its value. Left out, adding a row told the host that value was gone.
  //
  // Extracted as an Effect Event so the mount-only effect below can keep an
  // empty dependency array honestly (no lint suppression needed), and done once
  // for the rows the list opens with: again after a removal, or after a user
  // clears a field, it would bring back what the host still holds.
  const seedRows = useEffectEvent(() => {
    if (store.get(isSeededAtom)) {
      return
    }

    const next = { ...store.get(valueAtom) }
    let changed = false

    for (const id of items) {
      for (const name of leafNames) {
        const key = itemKey(field.name, id, name)
        if (key in next) {
          continue
        }

        const { value } = readFieldEntry(store, hostPath, key)
        if (isValidValue(value)) {
          next[key] = value
          changed = true
        }
      }
    }

    if (changed) {
      setValues(next)
    }
    store.set(isSeededAtom, true)

    // The rows the host had, or none it said so of, are its own. Not the ones
    // of a list in a row a rule gave, which is told of them before.
    const { value } = readFieldEntry(store, parentHostPath, field.name)
    if (Array.isArray(value)) {
      setWritten((previous) => ({
        [field.name]: { rowsFrom: 'host' },
        ...previous,
      }))
    }
  })

  useEffect(() => {
    seedRows()
  }, [])

  // What brought these rows, for the rules their fields run once they first
  // hold a value. See `ruleCauseAtom`.
  const setRuleCause = useSetAtom(ruleCauseAtom)
  const noteRowCause = useCallback(
    (stableIds: readonly number[], cause: ValueCause) => {
      setRuleCause((previous) => {
        const next = { ...previous }
        for (const stableId of stableIds) {
          next[`${field.name}.${stableId}`] = cause
        }
        return next
      })
    },
    [field.name, setRuleCause]
  )

  // What the list says of its rows it says of every field in them: the host
  // hands it back to each, which may have been typed in by then.
  const noteFields = useCallback(
    ({ items, rows }: RowsReport) => {
      const mounted = store.get(mountedListsAtom)
      const list = { items, leafNames }
      for (const [name, value] of rowEntries(field.name, list, rows, mounted)) {
        const { value: handed } = readFieldEntry(store, hostPath, name)
        settleReports(store, name, handed)
        noteReport(store, name, { isWaiting: isBehind, value })
      }
    },
    [field.name, hostPath, isBehind, leafNames, store]
  )

  const emitChange = useCallback(
    (next: RowsReport, origin: ValueOrigin) => {
      const report = onValueChangeRef.current
      if (!report) {
        return
      }

      noteFields(next)
      report({
        ...origin,
        name: translatePathRef.current(field.name),
        value: next.rows,
      })
    },
    [field.name, noteFields, onValueChangeRef, translatePathRef]
  )

  // Everything a rewrite of existing rows tells the consumer, in one place: the
  // list's array under its own name, then every positional name from `from` on
  // with what it holds now. Which names those are, and why the array alone is
  // not enough, is `positionalEntries`.
  //
  // Removing and assigning both go through here rather than each reporting on
  // its own, so a way of rewriting rows added later reports the whole of it by
  // construction. Adding a row rewrites nothing that was there, and keeps to the
  // array.
  const emitRows = useCallback(
    ({ from, previous, next }: RowsRewrite, origin: ValueOrigin) => {
      emitChange(next, origin)

      const report = onValueChangeRef.current
      if (!report) {
        return
      }

      noteFields({
        items: next.items.slice(from),
        rows: next.rows.slice(from),
      })
      const base = translatePathRef.current(field.name)
      const entries = positionalEntries(base, from, previous.rows, next.rows)
      for (const entry of entries) {
        report({ ...entry, ...origin })
      }
    },
    [emitChange, field.name, noteFields, onValueChangeRef, translatePathRef]
  )

  const addItem = useCallback(() => {
    if (itemsRef.current.length >= max) {
      return
    }

    const id = nextId.current++
    const nextItems = [...itemsRef.current, id]
    const rows = computeListValue(nextItems, store.get(valueAtom))
    const next = { items: nextItems, rows }

    noteRows({ items: itemsRef.current, rows: rows.slice(0, -1) }, next)
    noteRowCause([id], {
      name: translatePathRef.current(field.name),
      source: 'user',
    })
    setItems(nextItems)
    setWritten((previous) => ({
      ...previous,
      [field.name]: { rowsFrom: 'user' },
    }))
    touch(field.name)
    emitChange(next, { source: 'user' })
  }, [
    computeListValue,
    emitChange,
    field.name,
    itemsRef,
    max,
    noteRowCause,
    noteRows,
    setWritten,
    store,
    touch,
    translatePathRef,
  ])

  const handleRemove = useCallback(
    (index: number) => {
      if (itemsRef.current.length <= min) {
        return
      }

      const stableId = itemsRef.current[index]
      const nextItems = itemsRef.current.filter((_, i) => i !== index)

      // The row takes everything under it: its leaves, and the rows and values
      // of every list inside it, which are keys further down its name and ids
      // held under it. Leaving those would keep them for the life of the form.
      // See `isUnder`.
      const row = `${field.name}.${stableId}`
      const currentValues = store.get(valueAtom)
      const nextValues = omitUnder(currentValues, [row])
      setHeldRows((previous) => omitUnder(previous, [row]))
      forgetReports(store, row)

      const previous = {
        items: itemsRef.current,
        rows: computeListValue(itemsRef.current, currentValues),
      }
      const next = {
        items: nextItems,
        rows: computeListValue(nextItems, nextValues),
      }

      noteRows(previous, next)
      setItems(nextItems)
      setWritten((previous) => ({
        ...previous,
        [field.name]: { rowsFrom: 'user' },
      }))
      setValues(nextValues)
      touch(field.name)
      emitRows({ from: index, previous, next }, { source: 'user' })
    },
    [
      computeListValue,
      emitRows,
      field.name,
      itemsRef,
      min,
      noteRows,
      setHeldRows,
      setValues,
      setWritten,
      store,
      touch,
    ]
  )

  // Says this list is on screen and what it is holding, so a `value` event
  // aimed at it can be told apart from one aimed at an ordinary field, and so
  // a list above it can read this one back out. See `list-store`.
  //
  // Re-run on every change to `items` and not only on mount: the rows are the
  // half of this that goes stale, and a parent asking after an inner add would
  // otherwise be told about the rows the inner list had when it mounted.
  //
  // Withdrawing it is a second effect rather than this one's cleanup, so that
  // a row added or removed here is one write to the registry instead of a
  // withdrawal and a re-registration.
  const reportMounted = useSetAtom(useEntryAtom(mountedListsAtom, field.name))
  const keepValue = keepsValue(field)
  useEffect(() => {
    reportMounted({
      hostPath,
      items,
      leafNames,
      hidden: field.hidden === true,
      keepValue,
    })
  }, [field.hidden, hostPath, keepValue, items, leafNames, reportMounted])

  // Held exactly when the leaves keep their values on the way out, by the same
  // rule they read. See `useKeepsValue`.
  const keepsRows = useKeepsValue(field)
  const holdRows = useSetAtom(useEntryAtom(heldListRowsAtom, field.name))
  useEffect(() => {
    if (keepsRows) {
      holdRows(items)
    }
  }, [holdRows, items, keepsRows])

  // On the way out, leave what this list holds under its own name -- where a
  // list above it already looks -- and only then stop answering. Nothing is
  // left by one whose rows go with it: a rule hid it, or its leaves do not keep
  // their values, and the rows would be there with nothing in them.
  //
  // Being on screen and being able to answer are not the same thing. A list a
  // rule hides with `keepValue` is put away (see `PutAway`): it keeps its state
  // but its effects are torn down, so it stops answering while the values it
  // owns are still the live ones. Without the hand-off the list above would
  // report its row without them.
  //
  // Children unmount before their parent, so a list two deep has already
  // handed its own value over by the time the list above reads it here.
  useEffect(
    () => () => {
      if (field.name in store.get(heldListRowsAtom)) {
        const values = store.get(valueAtom)
        setValues({
          ...values,
          [field.name]: computeListValue(itemsRef.current, values),
        })
      }

      reportMounted(undefined)
    },
    [computeListValue, field.name, itemsRef, reportMounted, setValues, store]
  )

  const [pendingRows, reportPendingRows] = useAtom(
    useSharedEntryAtom(pendingListRowsEntryAtom, field.name)
  )

  // A row that survives an assignment keeps its fields on screen, and each one
  // whose value the assignment changed runs its change events on it, as a field
  // a rule writes does. A row that is new runs them as it mounts. Rows the host
  // put back are left out: their fields follow the host's value on their own.
  const getHandles = use(FieldHandlesContext)
  const runSurvivorRules = (
    { next, previous, survivors }: SurvivorValues,
    chain: RuleChain
  ) => {
    for (const stableId of survivors) {
      for (const leaf of leaves) {
        const key = itemKey(field.name, stableId, leaf.name)
        if (
          isList(leaf) ||
          chain.visited.has(key) ||
          deepEqual(previous[key], next[key])
        ) {
          continue
        }

        getHandles()
          .get(key)
          ?.runRules(next[key], {
            cause: chain.cause,
            visited: new Set([...chain.visited, key]),
          })
      }
    }
  }

  const applyRows = useEffectEvent(({ chain, report, rows }: PendingRows) => {
    // What the assignment is worth once this list's own rules are applied:
    // every leaf spelled in, the count clamped to `min`/`max`, and a leaf that
    // is a list of its own carrying rows normalised against *its* fields. See
    // `normalizeListRows` -- the recursion is what makes an assignment reach
    // past the row into the lists the row holds.
    const assigned = normalizeListRows(field, rows)
    const currentValues = store.get(valueAtom)
    const previous = {
      items: itemsRef.current,
      rows: computeListValue(itemsRef.current, currentValues),
    }

    // Assigning what is already there is not a change. Every other write path
    // in the library says so before it writes -- `createRecordAtomFamily`,
    // `useValue.applyValue`, the `apply` that hands the rows over -- and a
    // list is the most expensive one to get wrong: without this it rebuilds
    // every row and tells the consumer, which downstream can mean persisting
    // a whole document again for nothing.
    const rowsFrom = report?.source
    const isInPlace = deepEqual(previous.rows, assigned)

    // A list in a row a rule gave can come on screen once the host has recorded
    // that row, and opens with these in place. They are the rule's all the
    // same, and are noted as such.
    const isGiven =
      rowsFrom === 'event' &&
      ownEntry(store.get(writtenAtom), field.name)?.rowsFrom === 'event'
    if (isInPlace && !isGiven) {
      return
    }

    const source = report?.source === 'agent' ? 'agent' : 'host'
    const rowChain: RuleChain = chain ?? {
      cause: {
        name: translatePathRef.current(field.name),
        source,
      },
      visited: new Set([field.name]),
    }

    // Positional reuse, so a row that survives the assignment keeps its
    // identity: React sees the same key, the inputs are not remounted, and a
    // caret sitting in one of them stays where it was. Handing out fresh ids
    // for all of them would be simpler and would make an append flash the
    // whole list.
    const nextItems: number[] = []
    for (let index = 0; index < assigned.length; index++) {
      nextItems.push(itemsRef.current[index] ?? nextId.current++)
    }

    const nextValues = { ...currentValues }

    // Assigning means the rows that were here are gone, and so are their
    // values. Left behind, a value keyed by a stable id that comes round again
    // would surface inside a row that never had it.
    for (const stableId of itemsRef.current) {
      for (const name of leafNames) {
        delete nextValues[itemKey(field.name, stableId, name)]
      }
    }

    // Rows this assignment owes to the lists inside its rows, gathered so the
    // whole tree is one write to the atom rather than one per inner list.
    const deliveries: Record<string, PendingRows> = {}

    nextItems.forEach((stableId, index) => {
      const row = assigned[index]

      for (const leaf of leaves) {
        // Rows the host puts back, as an undo does, are no new say on a field
        // somebody emptied. Rows a rule or an agent assigns are new rows.
        const key = itemKey(field.name, stableId, leaf.name)
        const held = report ? undefined : currentValues[key]
        const value = assignedValue(leaf, row[leaf.name], held)
        if (value === undefined) {
          continue
        }

        // A leaf holds an assigned value the way it holds any other: a date
        // as `yyyy-MM-dd`. See `holdValue`.
        nextValues[key] = isList(leaf) ? value : holdValue(leaf, value)

        // A leaf that is a list cannot be written by writing it: its values are
        // keys one level deeper and its row count is state inside it, exactly
        // as for this list. So it is handed the rows the same way this list was
        // handed its own, and applies them itself -- which is also how a list
        // three deep is reached, one level handing on to the next.
        //
        // The array is still left under the leaf's own key above, because that
        // is where the inner list is read from while it is put away and its
        // effects are torn down, and it is what the delivery falls back to if
        // the inner list is not on screen to take it.
        if (isList(leaf)) {
          deliveries[key] = {
            chain: rowChain,
            report,
            rows: value as Array<Record<string, unknown>>,
          }
        }
      }
    })

    // Every row is decided anew, and so are the rows of the lists in them.
    setWritten((previous) => {
      const next = { ...previous, [field.name]: { rowsFrom } }
      for (const stableId of nextItems) {
        for (const leaf of leaves) {
          const key = itemKey(field.name, stableId, leaf.name)
          if (isList(leaf)) {
            next[key] = { rowsFrom }
          } else if (rowsFrom === 'event') {
            next[key] = { ...previous[key], given: nextValues[key] }
          }
        }
      }
      return next
    })
    if (Object.keys(deliveries).length > 0) {
      setPendingListRows((previous) => ({ ...previous, ...deliveries }))
    }
    if (isInPlace) {
      return
    }

    // The rows an assignment leaves out are the last ones.
    for (const stableId of itemsRef.current.slice(nextItems.length)) {
      forgetReports(store, `${field.name}.${stableId}`)
    }

    const next = { items: nextItems, rows: assigned }
    if (report) {
      noteRows(previous, next)
    } else {
      takeRows(nextItems)
    }

    noteRowCause(
      nextItems.filter((stableId) => !itemsRef.current.includes(stableId)),
      rowChain.cause
    )
    const survivors = itemsRef.current.filter((stableId) =>
      nextItems.includes(stableId)
    )
    setValues(nextValues)
    setItems(nextItems)

    // The assignment rather than a read-back of what was just written. An inner
    // list has not taken its delivery yet at this point -- it is still showing
    // the rows it had -- so reading the store here would tell the consumer
    // about a tree that is one commit out of date, which for a consumer that
    // saves what it is handed means saving the old rows. Every position is
    // reported from the first, since an assignment can rewrite all of them.
    //
    // Rows the host put back are already the host's, and telling it again
    // would read as a change of the user's: an undo recorded as a new edit.
    if (report) {
      emitRows({ from: 0, previous, next }, report)
      runSurvivorRules(
        { next: nextValues, previous: currentValues, survivors },
        rowChain
      )
    }
  })

  useEffect(() => {
    if (!pendingRows) {
      return
    }

    applyRows(pendingRows)
    reportPendingRows(undefined)
  }, [pendingRows, reportPendingRows])

  // How many rows the host held when this list last looked, and under which
  // name, so the list moves only when the host does. A list resuming its own
  // rows, or mounted with rows the host never saw, is not overruled for
  // disagreeing.
  const seenHostRef = useRef({ count: hostCount, name: hostName })

  // The host changing its mind about how many rows there are -- an undo, a
  // record swapped underneath -- is taken as an assignment of the host's rows,
  // the way a field takes a value the host puts back.
  const followHost = useEffectEvent(
    (name: string | undefined, count: number | undefined) => {
      if (name === undefined) {
        return
      }

      const seen = seenHostRef.current
      seenHostRef.current = { count, name }
      if (count === undefined || count === seen.count) {
        return
      }

      // Under another name because the list above moved the row this one is in:
      // the host can still hold there what the row before it had.
      if (seen.name !== undefined && seen.name !== name) {
        return
      }

      if (!isBehind() && count !== itemsRef.current.length) {
        applyRows({ rows: readHostRows() })
      }
    }
  )

  useEffect(() => {
    followHost(hostName, hostCount)
  }, [hostCount, hostName])

  // A fixed list offers neither control. `addItem` and `handleRemove` still
  // stop at the bounds, which a fixed list never reaches through the UI.
  const fixed = field.advanced?.fixed === true
  const canAdd = !fixed && items.length < max
  const canRemove = !fixed && items.length > min

  return [
    items,
    addItem,
    handleRemove,
    canAdd,
    canRemove,
    max,
    translatePath,
    hostPath,
    readHanded,
  ] as const
}
