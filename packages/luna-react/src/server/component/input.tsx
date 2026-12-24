import { InputGroup } from '../../component/input-group'
import { renderIfExists } from '../../lib/render-If-exists'
import {
  isObject,
  isValidValue,
  prepareDefaultValue,
  prepareInputProps,
  resolveSource,
  type AriaAttributes,
  type CommonProps,
  type DataAttributes,
  type Field,
  type Localization,
} from '@luna-form/core'
import type { Config } from '../../type'

export function Input(
  props: Readonly<{
    ariaAttributes?: AriaAttributes
    commonProps: CommonProps
    config: Config
    context?: Record<string, unknown>
    dataAttributes?: DataAttributes
    field: Field
    horizontal?: boolean
    localization?: Localization
    value?: Record<string, unknown>
  }>
) {
  // `resolveSource` reads the field's own value; the server holds the record.
  const own = props.value?.[props.field.name]
  const source = resolveSource(props.field, isObject(own) ? own : null)

  const { commonPropsWithOptions, defaultValue } = prepareInputProps(
    props.field,
    props.commonProps,
    {
      data: source,
      translations: props.localization?.translations,
      // Handed empty, the field starts from its default, as in the browser.
      value: isValidValue(own) ? props.value : undefined,
    }
  )

  const defaultProps = prepareDefaultValue(props.field, defaultValue)

  return renderIfExists(props.config.inputs[props.field.type], (Component) => (
    <InputGroup
      config={props.config}
      context={props.context}
      field={props.field}
      horizontal={props.horizontal}
      localization={props.localization}
      value={defaultValue}
    >
      {/* In the client's order: `advanced.data` first, so an attribute the
          form writes for its own rules is the form's to say. */}
      <Component
        {...props.dataAttributes}
        {...commonPropsWithOptions}
        {...props.ariaAttributes}
        {...defaultProps}
      />
    </InputGroup>
  ))
}
