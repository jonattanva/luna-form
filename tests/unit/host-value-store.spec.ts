import { createStore } from 'jotai'
import { describe, expect, test } from 'vitest'
import {
  hostEntryAtom,
  hostValueAtom,
  readHostEntry,
} from '@/packages/luna-react/src/client/lib/host-value-store'

describe('host value store', () => {
  // A host is free to hand over a value that is a function. The entry holds it
  // as the value under its name: jotai takes a function as an atom's read, or
  // as an update to apply, and would call it instead.
  test('holds a function the host hands over as a value, without calling it', () => {
    const store = createStore()
    const calls: unknown[] = []
    const first = (...args: unknown[]) => {
      calls.push(args)
      return 'from a call'
    }
    const second = (...args: unknown[]) => {
      calls.push(args)
      return 'from another call'
    }

    store.set(hostValueAtom, { plain: first })
    const entry = hostEntryAtom(store, 'plain')
    const unsubscribe = store.sub(entry, () => {})
    expect(readHostEntry(store.get(entry).value)).toEqual({
      found: true,
      value: first,
    })

    store.set(hostValueAtom, { plain: second })
    expect(readHostEntry(store.get(entry).value).value).toBe(second)
    expect(calls).toEqual([])
    unsubscribe()
  })
})
