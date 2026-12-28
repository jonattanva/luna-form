import { createContext } from 'react'
import type { Getter } from 'jotai'

export type TranslateListPath = (name: string) => string

// Module-level constant so the default context value keeps a stable identity:
// inputs outside any list subscribe to a value that never changes and therefore
// never re-render because of this context.
const identity: TranslateListPath = (name) => name

export const ListPathContext = createContext<TranslateListPath>(identity)

/**
 * What the host handed for a name the header of a row shows, while the form
 * holds nothing under it. The list the name is in answers. See `useFieldList`.
 */
export type ReadHanded = (get: Getter, name: string) => unknown

const nothingHanded: ReadHanded = () => undefined

export const ReadHandedContext = createContext<ReadHanded>(nothingHanded)
