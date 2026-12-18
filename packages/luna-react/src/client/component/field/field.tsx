import { Field as Component } from '../../../component/field/field'
import { FieldError } from '../../../component/field/field-error'
import { keepsValue } from '@luna-form/core'
import { memo, use, useMemo } from 'react'
import { fieldStateEntryAtom } from '../../lib/state-store'
import { inputErrorEntryAtom } from '../../lib/error-store'
import { useSharedEntryAtom } from '../../hook/use-entry-atom'
import { useAtomValue } from 'jotai'
import { ListPathContext } from '../../context/list-path-context'
import { PutAway } from '../guard/put-away'
import { usePutAway } from '../../hook/use-put-away'
import type { FieldProps } from '../../../component/field/field'

/**
 * Everything a field reads from the store, in one component, with the memo
 * around it rather than inside.
 *
 * Two wrappers used to sit outside that memo, one per atom, and both of them
 * ran on every render of the form: a hundred fields cost two hundred renders a
 * keystroke on a controlled host, for the memo underneath to then find every
 * prop unchanged. Outside, the same comparison stops the field whole, the two
 * reads included.
 *
 * Stopping there does not cut a field off from the store. What it reads are
 * subscriptions, so its own state and its own errors render it whatever its
 * props do -- which is the only way either of them changes.
 */
function FieldWithMeta(props: FieldProps) {
  const state = useAtomValue(
    useSharedEntryAtom(fieldStateEntryAtom, props.field.name)
  )
  const errors = useAtomValue(
    useSharedEntryAtom(inputErrorEntryAtom, props.field.name)
  )
  // The name the field carries in the page, with each row at its position, as
  // its control's `name` is. Its identity changes only when rows around it move.
  const translateListPath = use(ListPathContext)

  // A `state` event that sets `disabled` replaces what the field declares, in
  // either direction, for as long as its condition holds, and the declaration
  // is back once the event withdraws it. It goes into the field rather than
  // beside it, so `buildDisabled` and `buildReadOnly` read one
  // `field.disabled` -- the one the server tree, which has no state, reads
  // from the definition -- and `disabled` stays the form's lock alone. Kept
  // across renders because the field is what `useInput` builds its schema on.
  const disabled = state?.disabled
  const field = useMemo(
    () =>
      disabled === undefined || disabled === props.field.disabled
        ? props.field
        : { ...props.field, disabled },
    [disabled, props.field]
  )

  // The element, kept across renders. A field that is put away and shown again
  // is the same field with the same props, and what changed is only whether
  // it is on screen -- which is `PutAway`'s to draw. Built afresh, the element
  // rendered every kept field again on each hide and each show, fifty renders
  // for fifty fields, to produce what was already there.
  const shown = translateListPath(props.field.name)
  const content = useMemo(
    () => (
      <Component
        {...props}
        error={FieldError}
        errors={errors}
        field={field}
        shown={shown}
      />
    ),
    [errors, field, props, shown]
  )

  // A field that keeps its value through a hide is put away, mounted, rather
  // than dropped, once it has been shown. See `PutAway` and `usePutAway`.
  //
  // Its OWN declaration, which is what the clear a hide sets off reads, and not
  // `useKeepsValue`: that one also answers for a field inside a collapsible --
  // every row of a list is one -- whose value is kept when the CONTAINER folds
  // away, not when a rule hides the field. Putting such a field away would keep
  // on screen, once it is shown again, what the hide has just cleared.
  const keepValue = keepsValue(props.field)
  const hidden = state?.hidden ?? props.field.hidden ?? false
  if (!usePutAway(hidden, keepValue)) {
    return null
  }

  return keepValue ? <PutAway hidden={hidden}>{content}</PutAway> : content
}

/**
 * A field renders when something it can see has changed, and not because a
 * field elsewhere in the form did.
 *
 * The default comparison, on purpose. An earlier attempt wrote its own, and
 * that is a list of props kept in step by hand: the day someone adds one and
 * forgets this file, the field silently stops updating, and nothing -- not the
 * compiler, which does not ask a comparator to be exhaustive -- says so. The
 * failure is wrong data on screen, which is exactly how that attempt was found
 * out.
 *
 * What makes the default enough is that every prop reaching this component is
 * steady across a keystroke. The value the host holds no longer travels as a
 * prop, so `children` is a stable callback rather than a closure rebuilt
 * whenever that value moved; a field reads its own entry from the store, and
 * the one thing that has to be read while rendering comes through a context
 * whose identity never changes. What used to move, `errors`, is read from the
 * store now, on the inside of this comparison.
 */
export const Field = memo(FieldWithMeta)
