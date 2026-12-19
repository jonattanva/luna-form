import type {
  AgentTypes,
  AriaAttributes,
  BaseConfig,
  CommonProps,
  DataAttributes,
  Field,
  Fields,
  FormStateError,
  Localization,
  ToolSchema,
} from '@luna-form/core'

export type Slot = (props: {
  disabled?: boolean
  fields?: Fields
}) => React.ReactNode

export type Control =
  ((props: { isPending?: boolean }) => React.ReactNode) | React.ReactNode

export type Children = (props: {
  ariaAttributes?: AriaAttributes
  commonProps: CommonProps
  dataAttributes?: DataAttributes
  field: Field
  horizontal?: boolean
  // The form's language and dictionary, which the field's label, description
  // and change events write with.
  localization?: Localization
  readOnly?: boolean
}) => React.ReactNode

export type InputConfig<T extends React.ElementType> = {
  // The value an agent writes into a field of these types, for a type no
  // built-in one describes, or `false` to keep every field of them from
  // agents. See `defineCustomInput`.
  agent?: InputAgentOptions | false
  types: string | string[]
  input: React.ComponentProps<T>
}

/** How the tools of a form with `agent` describe a custom type. */
export type InputAgentOptions = Readonly<{
  /**
   * The value the field takes, in the part of JSON Schema every consumer
   * reads. Without it the field takes text.
   */
  schema: ToolSchema
}>

export type AlertProps = Readonly<FormStateError>

export type Config = BaseConfig<React.ComponentProps<React.ElementType>> & {
  // What each custom type says to agents, by type: the schema it declares,
  // or `false` for one kept from them.
  agentTypes?: AgentTypes
  alert?: React.ComponentType<AlertProps>
}

/**
 * Who changed a value: a person in the field (`user`), an agent through the
 * form's tools (`agent`), or a change event of the definition, a `value` that
 * writes it or a `state` that hides it (`event`).
 */
export type ValueSource = 'agent' | 'event' | 'user'

/**
 * What set off a change event: the field whose rule ran, under the name the
 * host knows it by, and what moved that field -- a person (`user`), an agent
 * (`agent`), the form opening on a value (`mount`) or the host writing one
 * (`host`). A rule can set off another, so this is the field at the start of
 * the chain, whichever field the last rule belonged to.
 */
export type ValueCause = Readonly<{
  name: string
  source: 'agent' | 'host' | 'mount' | 'user'
}>

/**
 * Who made a change, as a report carries it: a person or an agent, or a change
 * event together with what set it off.
 */
export type ValueOrigin =
  | Readonly<{ source: 'agent' | 'user' }>
  | Readonly<{ source: 'event'; cause: ValueCause }>

/**
 * One run of change events from what set it off to the last field it reached:
 * the `cause` every report of it carries, and the fields whose rules have run
 * in it, so a run that comes back to one of them writes it and stops there.
 */
export type RuleChain = Readonly<{
  cause: ValueCause
  visited: ReadonlySet<string>
}>

/** A value that changed, as `onValueChange` hands it to the host. */
export type ValueChange = Readonly<{
  name: string
  value: unknown
}> &
  ValueOrigin

export type InputChange = ValueChange &
  Readonly<{
    data?: DataAttributes
    type: string
  }>
