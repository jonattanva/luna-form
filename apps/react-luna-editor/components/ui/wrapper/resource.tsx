'use client'

import { useEffect, useState } from 'react'

declare global {
  interface Window {
    // How many times each field of this type did its work, by name: what a
    // test reads to tell a field that stayed from one that came back new.
    __lunaResourceLoads?: Record<string, number>
  }
}

// How long the work takes, standing in for a request to a server.
const DELAY = 300

/**
 * A control that does work of its own when it mounts and keeps the result in
 * its own state, as one that asks a server for a record does. What it shows is
 * that state, not the value the form hands it.
 *
 * It does the work only while it holds nothing, so one that keeps its state
 * never does it twice. One that is unmounted and mounted again starts empty,
 * says so with `aria-busy`, and does it over.
 */
export function Resource({
  'aria-labelledby': labelledBy,
  id,
  name,
  onChange,
}: {
  'aria-labelledby'?: string
  id?: string
  name?: string
  onChange?: (event: { target: { value: string } }) => void
}) {
  const [resource, setResource] = useState('')

  useEffect(() => {
    if (resource) {
      return
    }

    // Counted when the work is done rather than when it starts: a mount that
    // is taken down before then, as development mode does once, did none.
    const timer = window.setTimeout(() => {
      const key = name ?? ''
      const loads = { ...window.__lunaResourceLoads }
      const count = (loads[key] ?? 0) + 1
      window.__lunaResourceLoads = { ...loads, [key]: count }

      const value = `${key}-${count}`
      setResource(value)
      onChange?.({ target: { value } })
    }, DELAY)
    return () => window.clearTimeout(timer)
    // The work belongs to the mount, and to what it holds then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <input
      aria-busy={resource === ''}
      aria-labelledby={labelledBy}
      className="border-input h-9 w-full rounded-md border px-3 text-sm"
      id={id}
      name={name}
      readOnly
      value={resource}
    />
  )
}
