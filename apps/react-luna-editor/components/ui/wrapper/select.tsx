'use client'

import {
  Select as Component,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { reportValue, splitAria } from '@/lib/utils'
import { useEffect, useEffectEvent, type ComponentProps } from 'react'

export function Select({
  id,
  onChange,
  options = [],
  placeholder = 'Select an option',
  ...props
}: React.AriaAttributes & {
  id: string
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
  options?: Array<{ value: string; label: string }>
  placeholder?: string
}) {
  // The root renders no element of its own: the name and the error state the
  // form gives go to the button that takes focus.
  const [aria, selectProps] = splitAria(props)
  return (
    <Component onValueChange={reportValue(onChange)} {...selectProps}>
      <SelectTrigger className="w-45" id={id} {...aria}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Component>
  )
}

const PLANS = [
  { label: 'Basic', value: 'basic' },
  { label: 'Pro', value: 'pro' },
]

/**
 * A select with options of its own that reports every value it is handed, as one
 * built over a hidden native select can do: an empty one when it is none of its
 * options. Nobody chose that change, and the form has to tell.
 */
export function PlanSelect(
  props: ComponentProps<typeof Select> & { value?: string }
) {
  const { onChange, value } = props
  const answer = useEffectEvent(() => {
    if (value) {
      const isKnown = PLANS.some((plan) => plan.value === value)
      reportValue(onChange)(isKnown ? value : '')
    }
  })

  useEffect(() => {
    answer()
  }, [value])

  return <Select {...props} options={PLANS} />
}
