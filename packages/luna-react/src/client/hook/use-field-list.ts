import { deepEqual } from 'fast-equals'
import {
  clampRowCount,
  getInitialList,
  getListBounds,
  getListLeaves,
  hasOwn,
  holdValue,
  isEmptied,
  isList,
  isValidValue,
  keepsValue,
  normalizeListRows,
  type Field,
  type List,
  type Nullable,
} from '@luna-form/core'
import { useAtom, useSetAtom, useStore } from 'jotai'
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
  rowEntries,
  rowsOf,
  type RowEntry,
  type Rows,
} from '../lib/compose-list-value'
import {
  ListPathContext,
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
  hostEntryAtom,
  NO_WORD,
  readHostEntry,
  readHostValue,
  tellHost,
  type HeldHostValue,
} from '../lib/host-value-store'
import { isEchoOf, isSameRows } from '../lib/late-echo'
import { resolveValue } from '../lib/resolve-value'
import { FieldHandlesContext } from './use-apply'
import { useEntryAtom, useSharedEntryAtom } from './use-entry-atom'
import { useLatest } from './use-latest'
import { ruleCauseAtom, touchAtom, valueAtom } from '../lib/value-store'
import { omitUnder } from '../lib/store-helper'
import type {
  RuleChain,
  ValueCause,
  ValueChange,
  ValueOrigin,
} from '../../type'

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
  if (isList(leaf) || isValidValue(given)) {
    return given
  }
  if (isEmptied(held)) {
    return held
  }
  return isValidValue(leaf.defaultValue) ? leaf.defaultValue : given
}

// How many of the rows it had before a list remembers, for a host that puts
// them back.
const MAX_PAST = 64

// The name of what a row of `list` holds, with the row's position in `items`
// instead of its id. Any other name comes back as it is.
function placeRow(name: string, list: string, items: readonly number[]) {
  const prefix = `${list}.`
  if (name.startsWith(prefix)) {
    const [id, ...rest] = name.slice(prefix.length).split('.')
    const position = items.indexOf(Number(id))
    return position !== -1 ? [list, position, ...rest].join('.') : name
  }
  return name
}

export function useFieldList(
  field: List,
  value?: Nullable<Record<string, unknown>>,
  onValueChange?: (input: ValueChange) => void
) {
  const { min, max } = getListBounds(field)

  const store = useStore()

  // The rows this list held the last time it was on screen, if what they held
  // is still in the value atom. See `heldListRowsAtom`. A list that resumes is
  // already there -- its rows, and the rows of every list inside them, under
  // the same stable ids -- so it starts from there and from nothing else: the
  // value it would otherwise be mounted with is the one its row was mounted
  // with, and seeding or reading from that would put back what has been edited
  // since.
  const [resumed] = useState(() => {
    const held = store.get(heldListRowsAtom)[field.name]
    return held ? [...held] : undefined
  })

  const [items, setItems] = useState<number[]>(
    () => resumed ?? getInitialList(field, value)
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

  // The consumer's callback as the last commit left it, so `addItem` and
  // `handleRemove` keep their identity while still reporting to whoever is
  // listening now.
  const onValueChangeRef = useLatest(onValueChange)

  // Snapshot of the value prop captured once at mount. The parent compacts the
  // emitted array on every change, so the live prop can no longer be indexed by
  // stable id after a non-last removal. This original snapshot keeps the
  // `stable id -> initial value` mapping resolvable for seeding and as a
  // serialization fallback.
  //
  // It is also what every row starts from, for the same reason, and that is
  // what lets a row hold still: the snapshot keeps its identity for the life of
  // the list, where the live prop is a new object on every keystroke of a
  // controlled host. State rather than a ref, because the rows read it while
  // rendering.
  const [initialValue] = useState(resumed ? undefined : value)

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
    (name) => parentTranslate(placeRow(name, field.name, items)),
    [field.name, items, parentTranslate]
  )

  // The same translation as the last commit left it, for the handlers below.
  // They run after that commit -- a click, the effect that applies an
  // assignment -- so this is the translation they would have read anyway, and
  // reading it here is what lets them keep one identity while rows come and go.
  // Closing over `translatePath` itself rebuilt `handleRemove` with every row
  // added or removed, and every row is memoized on it: the whole list rendered
  // again, rows that had not moved included.
  const translatePathRef = useLatest(translatePath)

  const computeListValue = useCallback(
    (
      currentItems: readonly number[],
      values: Record<string, unknown>,
      readsHost = true
    ) => {
      // Where a leaf's value comes from, and why it is looked for in that
      // order, is `composeListValue` — a list holding a list is the case that
      // makes the order matter, and it can only be answered from the registry,
      // which is why the reading lives outside this hook.
      return composeListValue(
        { name: field.name, path: translatePathRef.current(field.name) },
        { items: currentItems, leafNames },
        {
          mounted: store.get(mountedListsAtom),
          readHost: readsHost
            ? (path) => readHostValue(store, path).value
            : undefined,
          values,
        }
      )
    },
    [field.name, leafNames, store, translatePathRef]
  )

  // Hydrate the flat value atom up front, keyed by stable id, from the initial
  // value prop. Collapsed items live inside <Activity mode="hidden">, where the
  // leaf inputs' hydration effect is suspended, so without this their values are
  // only reachable positionally — which breaks once a non-last item is removed
  // and the parent re-passes a compacted array. Seeding by stable id makes
  // preview, inputs and serialization read from the atom regardless of how the
  // parent reindexes `value`.
  //
  // Extracted as an Effect Event so the mount-only effect below can keep an
  // empty dependency array honestly (no lint suppression needed): re-seeding
  // after a removal or after a user clears a field would resurrect stale values
  // from the snapshot, so it must run exactly once.
  const seedInitialValues = useEffectEvent(() => {
    if (!initialValue) {
      return
    }

    const next = { ...store.get(valueAtom) }
    let changed = false

    // The value a list inside a row is handed is the one its row came with. One
    // shown again left something under its own name, and the host has moved on.
    const isShownAgain = hasOwn(next, field.name)

    for (const id of items) {
      for (const name of leafNames) {
        const key = itemKey(field.name, id, name)
        if (key in next) {
          continue
        }

        const resolved = isShownAgain
          ? readHostValue(store, translatePathRef.current(key)).value
          : resolveValue(key, initialValue)
        if (isValidValue(resolved)) {
          next[key] = resolved
          changed = true
        }
      }
    }

    if (changed) {
      setValues(next)
    }
  })

  useEffect(() => {
    seedInitialValues()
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

  // What the rows were before each change, latest first. A host that puts back
  // the ones it had, as an undo does, brings back the same rows.
  const pastRef = useRef<Rows[]>([])

  const placeRows = useCallback((previous: Rows, next: Rows) => {
    pastRef.current = [previous, ...pastRef.current].slice(0, MAX_PAST)
    setItems(next.items)
  }, [])

  // Reports what the rows hold from now on. The array says it of every field in
  // them, and `isReported` which are reported on their own too, by the name a
  // consumer can have them under.
  //
  // The names no row is left for go before the array: a consumer that keeps
  // each report by its path would build a row again to say, once the array has
  // one less, that it holds nothing.
  const reportRows = useCallback(
    (
      previous: Rows,
      next: Rows,
      origin: ValueOrigin,
      isReported: (entry: RowEntry) => boolean
    ) => {
      const hostName = translatePathRef.current(field.name)
      const entries = rowEntries(field, hostName, previous, next)
      const report = ({ name, value }: Pick<ValueChange, 'name' | 'value'>) =>
        onValueChangeRef.current?.({ ...origin, name, value })

      for (const entry of entries.filter((entry) => entry.isGone)) {
        tellHost(store, [entry])
        report(entry)
      }

      const list = { field, name: hostName, value: next.rows }
      const left = entries.filter((entry) => !entry.isGone)
      tellHost(store, [list, ...left])
      report(list)
      left.filter(isReported).forEach(report)
    },
    [field, onValueChangeRef, store, translatePathRef]
  )

  const addItem = useCallback(() => {
    if (itemsRef.current.length >= max) {
      return
    }

    const id = nextId.current++
    const previous = {
      items: itemsRef.current,
      rows: computeListValue(itemsRef.current, store.get(valueAtom)),
    }
    const row = Object.fromEntries(leafNames.map((name) => [name, undefined]))
    const next = {
      items: [...previous.items, id],
      rows: [...previous.rows, row],
    }

    noteRowCause([id], {
      name: translatePathRef.current(field.name),
      source: 'user',
    })
    placeRows(previous, next)
    touch(field.name)

    // A row added rewrites nothing that was there: the array says it all.
    reportRows(previous, next, { source: 'user' }, () => false)
  }, [
    computeListValue,
    field.name,
    itemsRef,
    leafNames,
    max,
    noteRowCause,
    placeRows,
    reportRows,
    store,
    touch,
    translatePathRef,
  ])

  const handleRemove = useCallback(
    (index: number) => {
      if (itemsRef.current.length <= min) {
        return
      }

      // The row takes everything under it: its leaves, and the rows and values
      // of every list inside it, which are keys further down its name and ids
      // held under it. Leaving those would keep them for the life of the form.
      // See `isUnder`.
      const row = `${field.name}.${itemsRef.current[index]}`
      const currentValues = store.get(valueAtom)
      const previous = {
        items: itemsRef.current,
        rows: computeListValue(itemsRef.current, currentValues),
      }
      const isKept = (_: unknown, at: number) => at !== index
      const next = {
        items: previous.items.filter(isKept),
        rows: previous.rows.filter(isKept),
      }

      placeRows(previous, next)
      setHeldRows((previous) => omitUnder(previous, [row]))
      setValues(omitUnder(currentValues, [row]))
      touch(field.name)
      reportRows(previous, next, { source: 'user' }, (entry) => entry.isMoved)
    },
    [
      computeListValue,
      field.name,
      itemsRef,
      min,
      placeRows,
      reportRows,
      setHeldRows,
      setValues,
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
      items,
      leafNames,
      hidden: field.hidden === true,
      keepValue,
    })
  }, [field.hidden, keepValue, items, leafNames, reportMounted])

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
  // list above it already looks -- and only then stop answering.
  //
  // Being on screen and being able to answer are not the same thing. A
  // collapsed row lives in <Activity mode="hidden">, which keeps its state but
  // tears its effects down, so this list stops answering while the values it
  // owns are still the live ones. Without the hand-off the list above falls
  // back to the value the form was mounted with and re-emits that over
  // everything typed since: the same loss this registry exists to prevent, one
  // collapse later.
  //
  // Children unmount before their parent, so a list two deep has already
  // handed its own value over by the time the list above reads it here.
  //
  // One whose rows are not held lost what was in them: the host may be yet to
  // answer that a rule took it, so what it has is not read.
  useEffect(
    () => () => {
      const values = store.get(valueAtom)
      const isHeld = hasOwn(store.get(heldListRowsAtom), field.name)

      setValues({
        ...values,
        [field.name]: computeListValue(itemsRef.current, values, isHeld),
      })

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
    if (deepEqual(previous.rows, assigned)) {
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
    // whole list. Rows the list had before, which the host puts back as an undo
    // does, are those again.
    const isFromHost = !report
    const past = isFromHost
      ? pastRef.current.find(({ rows }) => isSameRows(field, rows, assigned))
      : undefined
    const reused = past ?? previous
    const nextItems = assigned.map(
      (_row, index) => reused.items[index] ?? nextId.current++
    )

    const nextValues = { ...currentValues }

    // Assigning means the rows that were here are gone, and so are their
    // values. Left behind, a value keyed by a stable id that comes round again
    // would surface inside a row that never had it.
    for (const stableId of previous.items) {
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
        // Rows the host puts back are no new say on a field somebody emptied.
        // Rows a rule or an agent assigns are new rows.
        const key = itemKey(field.name, stableId, leaf.name)
        const held = isFromHost ? currentValues[key] : undefined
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
        // is where the inner list is read from while it is collapsed and its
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

    const next = { items: nextItems, rows: assigned }
    noteRowCause(
      nextItems.filter((stableId) => !previous.items.includes(stableId)),
      rowChain.cause
    )
    const survivors = previous.items.filter((stableId) =>
      nextItems.includes(stableId)
    )
    placeRows(previous, next)
    setValues(nextValues)

    if (Object.keys(deliveries).length > 0) {
      setPendingListRows((previous) => ({ ...previous, ...deliveries }))
    }

    // The assignment rather than a read-back of what was just written. An inner
    // list has not taken its delivery yet at this point -- it is still showing
    // the rows it had -- so reading the store here would tell the consumer
    // about a tree that is one commit out of date, which for a consumer that
    // saves what it is handed means saving the old rows. Every position is
    // reported from the first, since an assignment can rewrite all of them.
    if (report) {
      reportRows(previous, next, report, () => true)
      runSurvivorRules(
        { next: nextValues, previous: currentValues, survivors },
        rowChain
      )
      return
    }

    // Rows the host put back are already the host's, and telling it again
    // would read as a change of the user's: an undo recorded as a new edit. A
    // record that also has a field under its own name may have something older
    // there, and the rows are what the host says of it now.
    const hostName = translatePathRef.current(field.name)
    const outdated = rowEntries(field, hostName, previous, next).filter(
      ({ field, name, value }) =>
        !isEchoOf(field, value, readHostValue(store, name).value)
    )
    tellHost(store, outdated)
  })

  useEffect(() => {
    if (!pendingRows) {
      return
    }

    applyRows(pendingRows)
    reportPendingRows(undefined)
  }, [pendingRows, reportPendingRows])

  const hostName = parentTranslate(field.name)

  // The host's word this list last heard. A list that comes on screen, with
  // rows of its own or without the ones the host has, is not overruled for
  // disagreeing. Nor is one that listens again, put away and shown, to a host
  // that says the same.
  const heardRef = useRef<HeldHostValue>(null)

  // The host changing its mind about how many rows there are -- an undo, a
  // record swapped underneath -- is taken as an assignment of the host's rows,
  // the way a field takes a value the host puts back. As many as there are and
  // each field follows the host on its own.
  const followHost = useEffectEvent((word: HeldHostValue) => {
    const heard = heardRef.current
    heardRef.current = word
    const isSame = heard === null || Object.is(heard.value, word.value)
    const isNews = !isSame && word !== NO_WORD

    const { found, value } = readHostEntry(word.value)
    const rows = rowsOf(value)
    const count = clampRowCount(rows.length, { min, max })
    if (isNews && found && count !== itemsRef.current.length) {
      applyRows({ rows })
    }
  })

  // Listened to rather than rendered: a letter typed in a row by the host's own
  // hand is a new array too, and the list has nothing to draw for it.
  useEffect(() => {
    const entry = hostEntryAtom(store, hostName)
    const listen = () => followHost(store.get(entry))
    const leave = store.sub(entry, listen)
    listen()
    return leave
  }, [hostName, store])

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
    initialValue,
  ] as const
}
