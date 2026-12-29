// The browser's own controls, which can be used before the page's code arrives:
// the ones of Radix do nothing until then.

type Option = Readonly<{ label: string; value: string }>

export function NativeSelect({
  options = [],
  placeholder,
  ...props
}: React.ComponentProps<'select'> & {
  options?: readonly Option[]
  placeholder?: string
}) {
  return (
    <select {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export function NativeRadio({
  'aria-labelledby': labelledBy,
  id,
  options = [],
  value,
  ...props
}: React.ComponentProps<'input'> & { options?: readonly Option[] }) {
  return (
    <div aria-labelledby={labelledBy} id={id} role="radiogroup">
      {options.map((option) => (
        <label key={option.value}>
          <input
            {...props}
            checked={value === option.value}
            type="radio"
            value={option.value}
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}

export function NativeCheckbox({
  onChange,
  ...props
}: Omit<React.ComponentProps<'input'>, 'onChange'> & {
  onChange?: (event: { target: { value: boolean } }) => void
}) {
  return (
    <input
      {...props}
      onChange={(event) =>
        onChange?.({ target: { value: event.target.checked } })
      }
      type="checkbox"
    />
  )
}

export function NativeChips({
  onChange,
  options = [],
  value = [],
  ...props
}: Omit<React.ComponentProps<'select'>, 'onChange' | 'value'> & {
  onChange?: (event: { target: { value: string[] } }) => void
  options?: readonly Option[]
  value?: string[]
}) {
  return (
    <select
      {...props}
      multiple
      onChange={(event) =>
        onChange?.({
          target: {
            value: Array.from(
              event.target.selectedOptions,
              (option) => option.value
            ),
          },
        })
      }
      value={value}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
