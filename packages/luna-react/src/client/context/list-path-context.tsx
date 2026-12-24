import { createContext } from 'react'
import type { Getter } from 'jotai'

export type TranslateListPath = (name: string) => string

// Module-level constant so the default context value keeps a stable identity:
// inputs outside any list subscribe to a value that never changes and therefore
// never re-render because of this context.
const identity: TranslateListPath = (name) => name

export const ListPathContext = createContext<TranslateListPath>(identity)

/**
 * The name the host's record has a field under, or none for a field in a row it
 * does not hold. The rows of a list go by position there too, but by the
 * position they had when the host last spoke of them. See `useHostRows`.
 *
 * Read from an atom rather than closed over the rows, so the answer of the host
 * renders only the fields whose name it changes.
 */
export type HostPath = (get: Getter, name: string) => string | undefined

const hostIdentity: HostPath = (_get, name) => name

export const HostPathContext = createContext<HostPath>(hostIdentity)

/**
 * What the host handed for a name the header of a row shows, while the form
 * holds nothing under it. The list the name is in answers. See `useFieldList`.
 */
export type ReadHanded = (get: Getter, name: string) => unknown

const nothingHanded: ReadHanded = () => undefined

export const ReadHandedContext = createContext<ReadHanded>(nothingHanded)
