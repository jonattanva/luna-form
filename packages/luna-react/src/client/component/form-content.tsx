import { FailedSubmitContext } from '../context/failed-submit-context'
import { FieldSetAdvanced } from './field/field-set-advanced'
import { Form as Body } from '../../component/form'
import { Input } from './input'
import { Slot } from './slot/slot'
import { VisibilityGuard } from './guard/visibility-guard'
import { renderIfExists } from '../../lib/render-If-exists'
import { collectSourceTargets, prepare } from '@luna-form/core'
import { useFormState, type FormState } from '../hook/use-form-action'
import { useCallback, useEffect, useMemo, type RefObject } from 'react'
import { hostValueAtom } from '../lib/host-value-store'
import { useEarlyChanges } from '../hook/use-early-changes'
import { useLatest } from '../hook/use-latest'
import { useSchema } from '../hook/use-schema'
import { useSetAtom } from 'jotai'
import type { AgentOptions } from '../lib/agent-tools'
import type { FieldHandle } from '../hook/use-apply'
import type { useSubmission } from '../hook/use-agent-tools'
import type { Children, Config, Control, ValueChange } from '../../type'
import type {
  Definition,
  Localization,
  Nullable,
  Sections,
  ZodSchema,
} from '@luna-form/core'

/**
 * What `Form` keeps across a start over, which the content of a form is handed
 * rather than making: the `<form>`, the registry its fields' handles go into,
 * and what the tools record of its submissions. `onReset` starts the form over
 * after a success. See `Form`.
 */
export type StartOver = Readonly<{
  formRef: RefObject<HTMLFormElement | null>
  localization: Localization
  onRegisterApply: (name: string, handle: FieldHandle) => () => void
  onReset: () => void
  submission: ReturnType<typeof useSubmission>
}>

export function FormContent<
  T extends Record<string, unknown> = Record<string, unknown>,
  F = Record<string, unknown>,
>(
  props: Readonly<{
    advanced?: {
      step?: boolean
    }
    action?: (formData: F, schema?: ZodSchema) => Promise<FormState<T>>
    agent?: AgentOptions
    children?: Control
    config: Config
    context?: Record<string, unknown>
    definition?: Definition
    lang?: string
    onSuccess?: (data: T) => void
    onValueChange?: (input: ValueChange) => void
    readOnly?: boolean
    sections: Sections
    translations?: Record<string, Record<string, string>>
    value?: Nullable<T>
  }> &
    StartOver
) {
  // The language and the dictionary travel together to every field, as one
  // object that keeps its identity while neither changes: the dictionary is a
  // dependency of the per-field schema memo. Merged once, by `Form`, which
  // hands the agent's tools the same one.
  const { localization } = props
  const translations = localization.translations

  // The fields whose options a `source` event installs, which no schema can
  // hold to the options their definition writes. Read off the same resolved
  // sections the form renders, which `prepare` hands back unchanged while
  // nothing it reads changes.
  const sourceTargets = useMemo(
    () =>
      collectSourceTargets(
        prepare(props.sections, props.definition, props.context).flatMap(
          (section) => section.fields ?? []
        )
      ),
    [props.sections, props.definition, props.context]
  )

  const [getSchema, getField, onRegister, onUnmount] = useSchema()
  const { formRef, onRegisterApply, submission } = props
  const onSuccess = props.onSuccess
  const [action, state, isPending, onSubmit] = useFormState(
    getSchema,
    formRef,
    props.action,
    {
      onReset: props.onReset,
      onSuccess: (data: T) => {
        submission.onSuccess(data)
        onSuccess?.(data)
      },
      validation: props.config.validation.submit,
      translations,
    }
  )

  // A form that has started over begins with an action state of its own,
  // which is no submission, and has its fields mounted and reported: a success
  // held for it is told now. Before `observe` is handed it. See
  // `useSubmission`.
  useEffect(() => {
    submission.restart()
  }, [submission])

  useEffect(() => {
    submission.observe(state, isPending)
  }, [isPending, state, submission])

  const isShowingError =
    props.config.validation.showError && !state.success && state.error

  // The submit that failed, while it is the last one. A field holding an error
  // reads it to bring that error into view through whatever collapsed section
  // or row keeps it off the screen. See `FieldError`.
  const failed = !state.success && state.error ? state : null

  // The host's callback, held steady. A host that declares `onValueChange`
  // inline -- the ordinary way to write it -- hands us a new function on every
  // one of its renders, and that alone gives every field new props on every
  // keystroke. The library should not need the host to memoize anything to
  // behave well.
  //
  // Still `undefined` when the host passed nothing, because that is a question
  // the rest of the code asks: `reportTarget` skips a lookup entirely when
  // there is no one to report to, and a wrapper that is always defined would
  // quietly take that away.
  const onValueChangeRef = useLatest(props.onValueChange)

  const hasValueChange = !!props.onValueChange
  const onValueChange = useMemo(
    () =>
      hasValueChange
        ? (input: ValueChange) => onValueChangeRef.current?.(input)
        : undefined,
    [hasValueChange, onValueChangeRef]
  )

  // The `children` every field is handed, and what a field is memoized on.
  // Everything it closes over is steady now: the value the host holds reaches a
  // field through the store and the context, so this is not rebuilt when that
  // changes.
  const renderInput = useCallback<Children>(
    (internal) => (
      <Input
        {...internal}
        config={props.config}
        context={props.context}
        getField={getField}
        onRegister={onRegister}
        onRegisterApply={onRegisterApply}
        onUnmount={onUnmount}
        onValueChange={onValueChange}
        sourceTargets={sourceTargets}
      />
    ),
    [
      sourceTargets,
      getField,
      onRegister,
      onRegisterApply,
      onUnmount,
      onValueChange,
      props.config,
      props.context,
    ]
  )

  // What the host holds enters the store here, once, so a field can read its own
  // entry instead of being handed the whole record. What it held as the form
  // opened is there already. See `Form` and `useValue`.
  //
  // The host's value and nothing else. A failed submit used to hand its
  // FormData back through here as if the host had passed it -- flat, keyed by
  // the stable ids of list rows, with a scalar where a field keeps an array --
  // and the form held on to it until a submit succeeded: a row read the entry
  // of the row beside it, a chips field with one selection came back empty, and
  // the host could not put its own value back. The values need no help to
  // survive a failure. They are in the store already, a failure clears nothing,
  // and nothing resets the form after one; see `useFormState`.
  //
  // In an effect rather than during render, because writing a store while
  // rendering is not a thing React lets a component do honestly.
  //
  // That costs a commit, and a child's effects run before this one, so nothing
  // in a child may decide anything final from its own effect. `useValue`
  // re-applies whenever its entry moves and does not care. The initial change
  // events do decide once, which is why they ask from the microtask after the
  // commit rather than from their effect. See `useHostEntryReader`.
  const setHostValue = useSetAtom(hostValueAtom)
  useEffect(() => {
    setHostValue(props.value ?? null)
  }, [setHostValue, props.value])

  useEarlyChanges(formRef, getSchema)

  return (
    <>
      {isShowingError &&
        renderIfExists(props.config.alert, (Alert) => (
          <div className="mb-4 w-full">
            <Alert
              description={state.error?.description}
              details={state.error?.details}
              title={state.error!.title}
            />
          </div>
        ))}
      <FailedSubmitContext value={failed}>
        <Body
          action={action}
          advanced={props.advanced}
          config={props.config}
          context={props.context}
          control={props.children}
          definition={props.definition}
          formRef={formRef}
          collapsible={FieldSetAdvanced}
          guard={VisibilityGuard}
          isPending={isPending}
          noValidate
          onSubmit={onSubmit}
          readOnly={props.readOnly}
          sections={props.sections}
          translations={translations}
        >
          {({ disabled, fields }) => (
            <Slot
              config={props.config}
              context={props.context}
              disabled={disabled}
              fields={fields}
              localization={localization}
              onValueChange={onValueChange}
              style={props.config.style}
            >
              {renderInput}
            </Slot>
          )}
        </Body>
      </FailedSubmitContext>
    </>
  )
}
