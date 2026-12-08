import { atom, useAtomValue } from 'jotai'
import { fieldStateAtom } from '../../lib/state-store'
import { isGuardHidden } from '../../../lib/visibility'
import {
  keepsAnyValue,
  type Field,
  type Fields,
  type List,
} from '@luna-form/core'
import { PutAway } from './put-away'
import { usePutAway } from '../../hook/use-put-away'
import { useMemo } from 'react'

export function VisibilityGuard(
  props: Readonly<{
    children: React.ReactNode
    container?: Field | List
    fields: Fields
  }>
) {
  // A boolean, and not the record every field's state is written into. A
  // `state` event that hides one field rewrites that record, and a guard
  // subscribed to it woke up for all of them and walked its own fields again to
  // reach the answer it already had. Derived, the answer is what jotai
  // compares, so the only guard that renders is the one whose answer changed.
  //
  // The atom is made with the guard and collected with it, the same shape a row
  // uses in `useLiveItemValue`: nothing is cached by name.
  const hiddenAtom = useMemo(
    () =>
      atom((get) =>
        isGuardHidden(get(fieldStateAtom), props.fields, props.container)
      ),
    [props.container, props.fields]
  )
  const hidden = useAtomValue(hiddenAtom)

  // What is inside is put away rather than dropped when something in it keeps
  // its value by its own declaration: a list that does, or a section that lays
  // out a field or a list that does. Dropping the container would unmount the
  // field it holds and lose the state `PutAway` keeps. The declaration and not
  // what a collapsible around it lends, for the reason `Field` gives.
  const keepValue = useMemo(
    () => keepsAnyValue(props.container ? [props.container] : props.fields),
    [props.container, props.fields]
  )

  if (!usePutAway(hidden, keepValue)) {
    return null
  }

  return keepValue ? (
    <PutAway hidden={hidden}>{props.children}</PutAway>
  ) : (
    props.children
  )
}
