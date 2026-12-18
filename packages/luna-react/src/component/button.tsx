import { ChevronIcon } from './chevron-icon'
import { twMerge } from 'tailwind-merge'

type ButtonProps = Readonly<Omit<React.ComponentProps<'button'>, 'type'>>

// Every button the form draws is an action of its own, never a submit, and
// shares one keyboard focus ring. A caller adds only what sets it apart.
export function Button(props: ButtonProps) {
  const { className, ...rest } = props

  return (
    <button
      {...rest}
      className={twMerge(
        'rounded focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none',
        className
      )}
      type="button"
    />
  )
}

// A button that opens and closes the content after it: the chevron shows the
// state and aria-expanded announces it, so neither can be left out.
export function DisclosureButton(
  props: ButtonProps &
    Readonly<{
      chevron?: 'start' | 'end'
      expanded: boolean
    }>
) {
  const { chevron = 'start', children, className, expanded, ...rest } = props
  const icon = <ChevronIcon expanded={expanded} />

  return (
    <Button
      {...rest}
      aria-expanded={expanded}
      className={twMerge('flex items-center gap-2 text-left', className)}
    >
      {chevron === 'start' && icon}
      {children}
      {chevron === 'end' && icon}
    </Button>
  )
}
