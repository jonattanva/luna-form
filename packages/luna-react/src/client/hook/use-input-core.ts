import { fieldStateAtom } from '../lib/state-store'
import { ListPathContext } from '../context/list-path-context'
import {
  readGiven,
  readHostValue,
  repeatHost,
  tellHost,
} from '../lib/host-value-store'
import { composeListValue, rowEntries, rowsOf } from '../lib/compose-list-value'
import { isUnder, omitKey, omitUnder, ownEntry } from '../lib/store-helper'
import { inputErrorAtom } from '../lib/error-store'
import {
  heldListRowsAtom,
  mountedListsAtom,
  pendingListRowsAtom,
  translateRows,
  type HeldList,
  type MountedList,
} from '../lib/list-store'
import {
  appliedAutoFillAtom,
  pendingAutoFillAtom,
  ruleCauseAtom,
  valueAtom,
} from '../lib/value-store'
import { deepEqual } from 'fast-equals'
import { use, useCallback, useTransition } from 'react'
import { useEntryAtom } from './use-entry-atom'
import { useInput } from './use-input'
import { useLatest } from './use-latest'
import { useSetAtom, useStore } from 'jotai'
import { useTimeout } from './use-timeout'
import {
  applyTransform,
  applyTransformToChange,
  handleProxyEvent,
  handleSourceEvent,
  handleStateEvent,
  handleValueEvent,
  renderOptions,
  holdValue,
  isAnswered,
  isClickable,
  isDateRange,
  isEmpty,
  isInput,
  isList,
  isMultiple,
  isRows,
  isValidValue,
  keepsValue,
  resolveTarget,
  translate,
  type AriaAttributes,
  type CommonProps,
  type DataAttributes,
  type DataSource,
  type Field,
  type FieldState,
  type List,
  hasOwn,
  type Schema,
  type Value,
  validateCustom,
  type Localization,
} from '@luna-form/core'
import type { Config, InputChange, RuleChain, ValueCause } from '../../type'
import { FieldHandlesContext, type FieldHandle } from './use-apply'

// One run of `state` rules, from the change that started it to the last field
// it emptied. `visited` holds each field whose rules ran, so a chain that loops
// back on itself ends; `fromHost` says whether the host's own value set it off;
// `cause` is what set it off, and every report the run makes carries it.
type StatePass = Readonly<{
  cause: ValueCause
  fromHost: boolean
  visited: Set<string>
}>

export type InputCoreProps = Readonly<{
  ariaAttributes?: AriaAttributes
  commonProps: CommonProps
  config: Config
  context?: Record<string, unknown>
  dataAttributes?: DataAttributes
  field: Field
  getField: (name: string) => Field | undefined
  horizontal?: boolean
  localization?: Localization
  onRegister: (
    name: string,
    schema: Schema,
    field: Field,
    offered?: ReadonlySet<string>
  ) => void
  // Where the field leaves the way to write it from outside, through its own
  // change; what it hands back takes that out again. See `useSchema`.
  onRegisterApply: (name: string, handle: FieldHandle) => () => void
  onUnmount: (name: string, options?: { keepValue?: boolean }) => void
  onValueChange?: (input: InputChange) => void
  readOnly?: boolean
  sourceTargets?: ReadonlySet<string>
}>

// Whether the user's caret is in this field right now.
//
// Read off the document instead of tracked in state because the field that
// receives an auto-fill is rendered by a different component than the source
// that sends it. The element carries the field's name with each row at its
// position, the name a consumer reads, so the key the store holds is put the
// same way before comparing. See `translateRows`.
//
// No guard for a missing `document`: both callers reach this from an event
// handler or an effect, neither of which runs while rendering on the server.
function isFieldFocused(
  name: string,
  mounted: Readonly<Record<string, MountedList>>
) {
  const shown = translateRows(name, mounted, 'position')
  return (
    shown !== undefined &&
    document.activeElement?.getAttribute('name') === shown
  )
}

// The lists under these targets that have rows, a list in a row before the one
// the row is in: told the other way round, a host that writes a name into the
// rows it leads to would build them again.
function listsUnder(
  lists: Readonly<Record<string, HeldList>>,
  targets: readonly string[]
) {
  return Object.entries(lists)
    .filter(([key, { items }]) => isUnder(key, targets) && items.length > 0)
    .sort(([key], [other]) => other.length - key.length)
    .map(([key, { field }]) => ({ field, key }))
}

export function useInputCore(
  props: InputCoreProps,
  deps: Readonly<{
    setSource: (target: string, source?: DataSource) => void
    setValue: (value: unknown) => void
    value: unknown
  }>
) {
  const store = useStore()
  const entity = props.field.advanced?.entity

  // What the field's change still owes when it leaves the screen is done if its
  // value is still in the form. A transient field keeps none, and always acts.
  const setTimeoutRef = useTimeout(
    () =>
      props.field.advanced?.transient === true ||
      hasOwn(store.get(valueAtom), props.field.name)
  )
  const [, startTransition] = useTransition()

  // Translates consumer-facing names from the list's stable id to the item's
  // current position (identity outside lists). Its identity changes when the
  // rows of a list around this field move, and only then: exactly when the
  // name the control carries has to change with them.
  const translateListPath = use(ListPathContext)
  const getHandles = use(FieldHandlesContext)

  const { setValue, value, setSource } = deps
  const isHeard = !!props.onValueChange

  const valueRef = useLatest(value)
  const translations = props.localization?.translations
  const translationsRef = useLatest(translations)

  const hasClickable = isClickable(props.field)

  const setValues = useSetAtom(valueAtom)
  const setFieldStates = useSetAtom(fieldStateAtom)
  const setErrors = useSetAtom(useEntryAtom(inputErrorAtom, props.field.name))
  const setAppliedAutoFill = useSetAtom(appliedAutoFillAtom)
  const setPendingAutoFill = useSetAtom(pendingAutoFillAtom)
  const setPendingListRows = useSetAtom(pendingListRowsAtom)
  const setHeldListRows = useSetAtom(heldListRowsAtom)
  const setRuleCause = useSetAtom(ruleCauseAtom)

  const schema = useInput(props.field, {
    lang: props.localization?.lang,
    onRegister: props.onRegister,
    onUnmount: props.onUnmount,
    sourceTargets: props.sourceTargets,
    translations,
  })

  const placeholder = translate(props.commonProps.placeholder, translations)

  // The control is named the way the consumer names the field: with each row
  // at its position, not by the id the store keeps it under. Anything that
  // finds a control by `name` -- a host's script, a test, `FormData` -- then
  // finds the row it sees, whatever rows were added, removed or assigned
  // before it. The submit puts the ids back; see `useFormState`.
  const commonProps = {
    ...props.commonProps,
    name: translateListPath(props.field.name),
    placeholder,
  }

  // What a target declares, wherever it is declared.
  //
  // Two registries, because a target can be either kind and neither knows
  // about the other: `getField` answers from what `onRegister` fills on the
  // input path and never sees a container, and `mountedListsAtom` is what a
  // list publishes about itself. Asking only the first is what let a list keep
  // its values through a hide while an input beside it lost them -- the same
  // declaration reading two ways depending on how the form phrased the hiding.
  //
  // A target neither registry knows is `undefined`, and every question below
  // then answers the safe way: do not clear. The cost of a wrong `true` is the
  // user's data.
  function getDeclaration(target: string): Field | List | undefined {
    return props.getField(target) ?? store.get(mountedListsAtom)[target]?.field
  }

  function getTransform(target: string) {
    const current = props.getField(target)
    if (current && isInput(current)) {
      const transform = current.advanced?.transform
      if (transform) {
        return transform
      }
    }
  }

  // What set off a write that can bring `name` to run its own rules without a
  // change of its own. See `ruleCauseAtom`.
  function noteCause(name: string, cause: ValueCause) {
    setRuleCause((previous) => ({ ...previous, [name]: cause }))
  }

  // Names a target's new value for the consumer, under the name its record has
  // it by. What writes or clears a target is a change event of another field, so
  // that is the source it names. Noted for a consumer that does not listen too:
  // what a rule took does not come back from it.
  function reportTarget(
    field: Field | List,
    name: string,
    value: unknown,
    cause: ValueCause
  ) {
    tellHost(store, [{ field, name, value }], { by: 'event', isHeard })
    props.onValueChange?.({
      cause,
      name,
      source: 'event',
      type: field.type,
      value,
    })
  }

  // Writes an auto-filled value to a target and records it as ours, so a later
  // pass can still tell it apart from something the user typed.
  //
  // The target then runs its own change events on the value, as it would on a
  // change of its own, so what they reveal, hide or write follows the value
  // whoever wrote it. Within the chain that wrote it: a target whose rules have
  // already run in it is written and goes no further, or two fields writing
  // each other would never stop.
  function applyAutoFill(target: string, value: unknown, chain: RuleChain) {
    setValues((previous) => ({
      ...previous,
      [target]: value,
    }))

    setAppliedAutoFill((previous) => ({
      ...previous,
      [target]: value,
    }))

    // Mirror the auto-fill up to the consumer. Without this, the parent
    // never learns about the target's new value, so on reload (or any
    // re-render that drops the internal atom in favor of the value
    // prop) the auto-filled data is lost (Bug B).
    const field = props.getField(target)
    if (field) {
      reportTarget(field, translateListPath(target), value, chain.cause)
    }

    if (!chain.visited.has(target)) {
      getHandles()
        .get(target)
        ?.runRules(value, {
          cause: chain.cause,
          visited: new Set([...chain.visited, target]),
        })
    }
  }

  // Takes a hidden target's value out of the form and tells the consumer it is
  // gone. The two halves are one act, not two: on a form driven from outside,
  // the values live in the host, and a key the host still carries is a value
  // that is not gone. Hiding a field unmounts it, its entry goes with it, and
  // the moment the target is shown again `useValue` reads the host's copy and
  // puts it straight back -- so a clear the consumer was never told about
  // undoes itself. Reporting it is what makes it real, for the same reason
  // `applyAutoFill` reports what it writes.
  //
  // Read from the store rather than from inside the updater because the report
  // has to name what was actually there: a target holding nothing is nothing
  // to announce.
  //
  // The rows of a list go with their values, and the host is told that too: told
  // only of the values, it is left with rows that hold nothing, which come back
  // when the list does. A key whose field has already gone is passed over: its
  // own unmount cleared it, and there is nothing left to name it by.
  //
  // Returns the keys it emptied: what those fields asserted about others through
  // their own `state` rules stops holding with them. See `withdrawStates`.
  //
  // `fromHost` is a clear the host's own value set off -- an undo, a reset --
  // rather than the user's choice. That host has just said what every field
  // holds, so only what it holds is news to it: a key it does not carry, a
  // `defaultValue` the form filled in without a word among them, was never the
  // host's to lose. Announcing it anyway is a write into a host that only put
  // its values back, and an undo stack records that write as a step of its own.
  // A user's change keeps announcing everything it empties: the host may not
  // have caught up with what the form reported a moment ago, and a value it
  // missed would come back from it. Nobody changed anything when it is the form
  // opening that set it off, so that one announces nothing: the host goes on
  // holding what went, and a field that another rule keeps on screen takes it
  // back from there.
  function clearTargets(targets: string[], pass: StatePass): string[] {
    const previous = store.get(valueAtom) as Record<string, unknown>

    // A target takes everything under it with it. See `isUnder`.
    const cleared = Object.keys(previous).filter((key) => isUnder(key, targets))
    const lists = {
      ...store.get(heldListRowsAtom),
      ...store.get(mountedListsAtom),
    }

    // And the rows of every list it held, which are only worth keeping for as
    // long as their values are: left standing, a list shown again would come
    // back with rows for values that are gone. See `heldListRowsAtom`.
    setHeldListRows((previous) => omitUnder(previous, targets))
    setValues((previous) => omitUnder(previous, targets))

    // Named by the lists themselves: the rows can be of one this field is not
    // in, whose ids `translateListPath` does not know.
    const named = ({ field, key }: { field?: Field | List; key: string }) => {
      const name = translateRows(key, lists, 'position')
      return field && name ? [{ field, name }] : []
    }
    const fields = cleared
      .map((key) => ({ field: props.getField(key), key }))
      .flatMap(named)

    if (pass.cause.source === 'mount') {
      repeatHost(store, fields)
      return cleared
    }

    for (const { field, name } of [
      ...fields,
      ...listsUnder(lists, targets).flatMap(named),
    ]) {
      const isNews = !pass.fromHost || holds(field, name)
      if (isNews) {
        reportTarget(field, name, undefined, pass.cause)
      }
    }
    return cleared
  }

  // Whether the host holds something under a name: a value or, of a list, rows.
  function holds(field: Field | List, name: string): boolean {
    const { value } = readHostValue(store, name)
    return isList(field) ? rowsOf(value).length > 0 : isValidValue(value)
  }

  // Whether somebody has answered a field: the host, a person or an agent. What a
  // rule wrote is nobody's answer.
  //
  // `isNullAnswer` takes a `null` for one too. A key named as `undefined` never
  // is: that is how `withDeclaredFields` names a field the host never stored,
  // and a record read back from JSON leaves it out.
  function isFieldAnswered(target: string, isNullAnswer: boolean): boolean {
    const { by, value } = readGiven(store, translateListPath(target))
    const isRuled = by === 'event'
    if (isNullAnswer) {
      return value !== undefined && !isRuled
    }
    return isAnswered(props.getField(target), value) && !isRuled
  }

  // The same of a list, which is answered whole: once something in it is, or its
  // rows are, or when the host has rows for it that no rule has written in, none
  // of them included.
  function isListAnswered(target: string, list: MountedList): boolean {
    const path = translateListPath(target)
    const held = readHostValue(store, path).value
    const shown = composeListValue({ name: target, path }, list, {
      mounted: store.get(mountedListsAtom),
      values: store.get(valueAtom),
    })
    const given = [
      { field: list.field, name: path },
      ...rowEntries(
        list.field,
        path,
        { items: [], rows: rowsOf(held) },
        { items: [...list.items], rows: shown }
      ),
    ].map(({ field, name }) => ({ field, ...readGiven(store, name) }))

    const isRuled = given.some(({ by }) => by === 'event')
    const isSaved = isRows(held) && !isRuled
    const hasAnswer = given.some(({ by, field, value }) => {
      if (isList(field)) {
        return by === 'agent' || by === 'user'
      }
      return isAnswered(field, value) && by !== 'event'
    })
    return isSaved || hasAnswer
  }

  // What one `state` rule decided, applied to its targets. `from` is the field
  // whose rule it is: a `list/field` target names a sibling in that field's
  // row, so it has to be resolved against that field and no other. `pass` is
  // the run of rules this one belongs to; see `StatePass`.
  function applyState(
    from: string,
    targets: string[],
    state: FieldState | undefined,
    pass: StatePass
  ) {
    const newTargets = targets.map((target) => resolveTarget(target, from))

    // A target this shows runs its own rules once it is on screen holding a
    // value, and what they do is this run's doing.
    for (const target of newTargets) {
      noteCause(target, pass.cause)
    }

    setFieldStates((previous) => {
      if (state) {
        return newTargets.reduce(
          (previous, target) => ({
            ...previous,
            [target]: state,
          }),
          previous
        )
      }

      return newTargets.reduce((previous, target) => {
        return omitKey(previous, target)
      }, previous)
    })

    // One pass, and one `getDeclaration` per target. Asking twice --
    // once for `hidden`, once for `keepValue` -- meant two walks of the
    // schema registry for the same answer, and the registry is a linear
    // scan.
    //
    // The three cases, in the order they are decided:
    //
    //   state.hidden !== true  a rule that sets anything other than a
    //                          hide clears nothing.
    //   keepValue              a field that survives being put away
    //                          survives it however the form phrased the
    //                          hiding, so this outranks both branches
    //                          below rather than filtering one of them.
    //   otherwise              an explicit hide takes every target; a
    //                          target whose state is being removed is
    //                          taken only if it reverts to its own
    //                          static `hidden`.
    const targetsToClear = newTargets.filter((target) => {
      if (state !== undefined && state.hidden !== true) {
        return false
      }

      const declaration = getDeclaration(target)
      if (declaration && keepsValue(declaration)) {
        return false
      }

      return state?.hidden === true || declaration?.hidden === true
    })

    if (targetsToClear.length > 0) {
      withdrawStates(clearTargets(targetsToClear, pass), pass)
    }
  }

  // A field whose value is gone takes its `state` rules with it. What they
  // decided -- a sibling revealed, disabled, described -- hung on that value,
  // and the value is what a hide removes: "once a `state` action hides a
  // field, the value is gone". Leaving the decisions standing is what kept a
  // field on screen under a question nobody had answered.
  //
  // So each emptied field's rules are run again as if it held nothing, which
  // it now does. That can hide and empty further fields, whose rules go the
  // same way, as far down as the chain reaches. `pass.visited` counts each field
  // once, so a chain that loops back on itself still ends; the field whose own
  // change started it is in there from the start, because its rules are the
  // ones being applied.
  //
  // Only for what a hide emptied. A field that keeps its value through a hide
  // keeps what its rules decided, and one that held nothing had nothing
  // standing to withdraw.
  function withdrawStates(names: string[], pass: StatePass) {
    for (const name of names) {
      if (pass.visited.has(name)) {
        continue
      }

      pass.visited.add(name)

      const events = props.getField(name)?.event?.change
      if (!events) {
        continue
      }

      handleProxyEvent(events, ({ states }) => {
        handleStateEvent(null, states, (targets, state) => {
          applyState(name, targets, state, pass)
        })
      })
    }
  }

  // What this field's own `state` rules decide for the value it now holds.
  // `fromHost` says who put that value there; see `clearTargets`.
  function applyStates(
    selected: unknown,
    states: Parameters<typeof handleStateEvent>[1],
    cause: ValueCause,
    fromHost: boolean
  ) {
    handleStateEvent(selected, states, (targets, state) => {
      applyState(props.field.name, targets, state, {
        cause,
        fromHost,
        visited: new Set([props.field.name]),
      })
    })
  }

  // A ref and not an Effect Event: `useEffectEvent` is for a callback an effect
  // calls, and this one is called from `onChange`. What the ref buys is the same
  // thing either way -- the latest props reachable from a handler that does not
  // take them as dependencies, so `onChange` is not rebuilt on every render --
  // and `useLatest` is what keeps the writing out of the render body.
  //
  // `Value`, not `unknown`: what a field reports is what it holds, and for a
  // multi-value field that is the array itself -- stored as an array and handed
  // to the consumer as one. Nothing below narrows it back to text:
  // `applyTransformToChange` only runs for an `input/*` field, and only on a
  // string even then, so an array reaches `setValue` exactly as it arrived.
  // `shown` is the text the control held before the change: only what the
  // change wrote is rewritten, and the text it kept stays as it was. `source`
  // is who made the change, for the consumer.
  const onValueChangeRef = useLatest(
    (value: Value, source: 'agent' | 'user', shown?: string) => {
      // A transient field acts and keeps nothing: neither its own stored value
      // nor a word to the consumer. Its change events still go out -- they are
      // the only reason it exists -- so this returns before the two writes and
      // leaves `dispatchChange` in `input-base` alone.
      //
      // Leaving the stored value out is what lets it be pressed twice: the
      // `deepEqual(inputValue, valueRef.current)` guard in `shouldSkipChange`
      // compares against a value that is never written, so the second identical
      // press is not read as a no-op.
      if (props.field.advanced?.transient) {
        return
      }

      const newValue = isInput(props.field)
        ? applyTransformToChange(shown, value, props.field.advanced?.transform)
        : value

      // A picker says with `null` that nothing is picked, and the field holds
      // the blank any other holds once it is emptied. Holding nothing, it would
      // be one nobody has touched, and go back to its default.
      const held = newValue ?? ''
      setValue(held)

      const name = translateListPath(props.field.name)
      tellHost(store, [{ field: props.field, name, value: held }], {
        by: source,
        isHeard,
      })
      props.onValueChange?.({
        name,
        source,
        type: props.field.type,
        value: newValue,
      })
    }
  )

  // The same, read from `onChange` and from the mount-time run of
  // `useReplayedChangeEvents`. Both reach it after the commit it belongs to: a
  // layout effect is written before any effect of that commit runs. `chain` is
  // the run this one belongs to: every report it makes carries its cause.
  const applyChangeEventsRef = useLatest(
    (selected: unknown, chain: RuleChain) => {
      const events = props.field.event?.change
      if (!events) {
        return
      }

      // A filter in a payload formats in the form's language, as in a label.
      const language = renderOptions(props.localization?.lang)

      handleProxyEvent(events, ({ sources, states, values }) => {
        startTransition(() => {
          handleSourceEvent(
            selected,
            sources,
            (target, source) => {
              setSource(resolveTarget(target, props.field.name), source)
            },
            language
          )

          applyStates(selected, states, chain.cause, false)
        })

        // Outside the transition on purpose. Everything above rearranges the
        // form -- fields appearing, options being refetched -- and is better
        // interrupted than rushed. This one writes into a field the user may be
        // reaching for, and the focus test below is a decision about *now*, so it
        // has to be painted now: as a transition React commits it whenever it
        // likes -- 200ms later on a crowded form -- and by then the caret can be
        // in the target. Writing a controlled input's value while it has focus
        // collapses the selection to the end of the new text, so what is typed
        // next lands behind it (`customeremail` + `customer_email`).
        //
        // Same work either way, once per debounced batch: what changes is the
        // lane. It also splits the batch in two commits, so an event that both
        // fills a field and hides it now paints the value first.
        handleValueEvent(
          selected,
          values,
          (target, candidate, options) => {
            const newTarget = resolveTarget(target, props.field.name)
            const list = ownEntry(store.get(mountedListsAtom), newTarget)

            // The form opening, or the host handing data, is nobody's change:
            // what somebody answered stands, and the rule fills in the rest.
            const isReplay =
              chain.cause.source === 'mount' || chain.cause.source === 'host'

            // A list is written by handing its rows over, not by setting a value.
            // It holds nothing under its own name -- its values are flat keys of
            // the form `list.<id>.<leaf>` -- and how many rows it has is state
            // inside the component that renders it, which is the only thing that
            // can grow or shrink it. See `list-store`.
            //
            // Everything below is about a single value and does not carry over: a
            // list has no `transform`, cannot hold the caret, and gives
            // `onlyIfTargetEmpty` nothing to call empty. So this returns either
            // way -- a candidate that is not a list's worth of rows is a
            // definition pointing a list at the wrong shape, and there is no
            // sensible second place to put it.
            if (list) {
              if (isReplay && isListAnswered(newTarget, list)) {
                return
              }
              if (isRows(candidate)) {
                setPendingListRows((previous) => ({
                  ...previous,
                  [newTarget]: {
                    chain,
                    report: { cause: chain.cause, source: 'event' },
                    rows: candidate,
                  },
                }))
              }
              return
            }

            // A rule for empty targets takes a `null` for one somebody emptied.
            const isNullAnswer = options.onlyIfTargetEmpty
            if (isReplay && isFieldAnswered(newTarget, isNullAnswer)) {
              return
            }

            // Held the way the target holds a value it is given, a date as
            // `yyyy-MM-dd`, so a value the user did not type is no different.
            const transform = getTransform(newTarget)
            const targetField = props.getField(newTarget)
            const written = transform
              ? applyTransform(candidate, transform)
              : candidate
            const transformed = targetField
              ? holdValue(targetField, written)
              : written

            const previousValues = store.get(valueAtom) as Record<
              string,
              unknown
            >
            const current = previousValues[newTarget]

            // Only honor `onlyIfTargetEmpty` when the user has actually changed
            // the target since our last auto-fill. If `current` still equals the
            // value we wrote, the field is still in "auto-fill" mode and we
            // should keep mirroring the source — otherwise targets with
            // transforms freeze after the first character (Bug A).
            if (options.onlyIfTargetEmpty && !isEmpty(current)) {
              const applied = store.get(appliedAutoFillAtom)[newTarget]
              if (!Object.is(applied, current)) {
                return
              }
            }

            // Equal, not identical: a range is an array, held anew each time.
            if (deepEqual(transformed, current)) {
              return
            }

            // Held back rather than written, because the user is inside the
            // target: setting a controlled input's value while it has focus
            // collapses the selection to the end of the new text, so everything
            // typed next lands behind it -- `customeremail` + `customer_email`.
            // `onBlur` releases this the moment they leave the field, so the
            // auto-fill is postponed, never dropped (Bug C).
            if (isFieldFocused(newTarget, store.get(mountedListsAtom))) {
              setPendingAutoFill({
                chain,
                target: newTarget,
                value: transformed,
              })
              return
            }

            applyAutoFill(newTarget, transformed, chain)
          },
          language
        )
      })
    }
  )

  // The `state` rules alone, for a value the host put in the field rather than
  // one the user chose: an undo, a reset. What is revealed and hidden has to
  // follow the value whoever wrote it, or the form shows the fields of a choice
  // it no longer holds. The other actions stay with a change: a `value` action
  // would write into a host that has just said what every field holds, and a
  // `source` fetches for a choice someone made, not for one put back.
  const applyStateEventsRef = useLatest(
    (selected: unknown, cause: ValueCause) => {
      const events = props.field.event?.change
      if (!events) {
        return
      }

      handleProxyEvent(events, ({ states }) => {
        startTransition(() => {
          applyStates(selected, states, cause, true)
        })
      })
    }
  )

  // `Value`, not `string`: a `chips` field validates the array it holds, and
  // `getSchema` already builds it one that reads arrays (`getArraySchema`
  // coerces each entry and counts them for `required`). Stringifying it here to
  // fit a `string` parameter would hand that schema "email,sms" -- one item,
  // never empty, so `required` could never fail.
  //
  // `show: false` checks without putting the errors on screen, for a value
  // written from outside on a form that shows none until it is submitted.
  const validated = useCallback(
    (value: Value, show = true) => {
      const results = schema.safeParse(value)
      const errors = results.error?.issues.map((issue) => issue.message) ?? []

      const custom = props.field.validation?.custom
      const customErrors = custom
        ? validateCustom(
            value,
            custom,
            (name) => store.get(valueAtom)[name],
            translationsRef.current
          )
        : []

      // Nothing to report is no entry, rather than an entry holding nothing:
      // the record is what every reader asks, and it would otherwise keep an
      // empty array for every field the user has ever touched.
      const issues = [...errors, ...customErrors]
      if (show) {
        setErrors(issues.length > 0 ? issues : undefined)
      }
      return issues
    },
    [props.field.validation?.custom, schema, setErrors, store, translationsRef]
  )

  // The same again: read from `onBlur`, which is memoized and must not take a
  // dependency that changes on every render.
  const releasePendingAutoFillRef = useLatest(() => {
    const pending = store.get(pendingAutoFillAtom)

    if (pending?.target !== props.field.name) {
      return
    }

    setPendingAutoFill(null)

    // Only if the field is still untouched. Whatever the user typed while the
    // auto-fill was parked is theirs, and outranks it.
    if (isEmpty(store.get(valueAtom)[pending.target])) {
      applyAutoFill(pending.target, pending.value, pending.chain)
    }
  })

  const onBlur = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      if (!hasClickable) {
        // What the field holds, not what the element shows, for a range: the
        // text box shows whatever its component chose, and only the form holds
        // the two days behind it. Read from the store, which a change in the
        // same handler has already written, rather than from the last render.
        const held = (store.get(valueAtom) as Record<string, unknown>)[
          props.field.name
        ]
        const value = isDateRange(props.field)
          ? isMultiple(held)
            ? held
            : ''
          : event.target.value
        if (props.config.validation.blur) {
          validated(value)
        }
      }

      releasePendingAutoFillRef.current()
    },
    [
      hasClickable,
      props.config.validation.blur,
      props.field,
      releasePendingAutoFillRef,
      store,
      validated,
    ]
  )

  return {
    applyChangeEventsRef,
    applyStateEventsRef,
    commonProps,
    entity,
    onBlur,
    onValueChangeRef,
    setTimeoutRef,
    validated,
    valueRef,
  } as const
}
