import { atom, createStore } from 'jotai'
import { describe, expect, test } from 'vitest'
import type { Field, List } from '@/packages/luna-core/src/type'
import {
  getHostValue,
  hostEntryAtom,
  hostValueAtom,
  readGiven,
  readHostEntry,
  readHostValue,
  tellHost,
} from '@/packages/luna-react/src/client/lib/host-value-store'

const KIND: Field = { label: 'Kind', name: 'kind', type: 'input/text' }
const DAYS: Field = { label: 'Days', name: 'days', type: 'chips' }
const PETS: List = { fields: [KIND], name: 'pets', type: 'list' }

const DOG = { kind: 'dog' }
const CAT = { kind: 'cat' }

// Who tells the host, which listens.
const PERSON = { by: 'user', isHeard: true } as const

type Store = ReturnType<typeof createStore>
type Pets = Array<{ kind?: string }>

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

  test('says nothing of what the host hands back, and says what is its own', () => {
    const store = createStore()
    store.set(hostValueAtom, { kind: 'dog' })
    const said = listen(store, ['kind'])

    tellHost(store, [{ field: KIND, name: 'kind', value: 'c' }], PERSON)
    tellHost(store, [{ field: KIND, name: 'kind', value: 'cat' }], PERSON)
    said.length = 0
    store.set(hostValueAtom, { kind: 'c' })
    store.set(hostValueAtom, { kind: 'cat' })
    expect(said).toEqual([])

    store.set(hostValueAtom, { kind: 'dog' })
    expect(said).toEqual([['kind', { value: 'dog' }]])
  })

  test('reads what the host was last told until it says something else', () => {
    const store = createStore()
    store.set(hostValueAtom, { kind: 'dog' })
    tellHost(store, [{ field: KIND, name: 'kind', value: 'c' }], PERSON)
    tellHost(store, [{ field: KIND, name: 'kind', value: undefined }], PERSON)
    expect(readHostValue(store, 'kind')).toMatchObject({ value: undefined })

    store.set(hostValueAtom, { kind: 'c' })
    expect(readHostValue(store, 'kind')).toMatchObject({ value: undefined })

    store.set(hostValueAtom, { kind: 'cow' })
    expect(readHostValue(store, 'kind')).toEqual({ found: true, value: 'cow' })
  })

  // What a reader that comes on screen meanwhile is given.
  test('says to a new reader what the host was told, and that it was', () => {
    const store = createStore()
    store.set(hostValueAtom, { kind: 'dog' })
    tellHost(store, [{ field: KIND, name: 'kind', value: 'cat' }], PERSON)

    expect(store.get(hostEntryAtom(store, 'kind'))).toEqual({
      isTold: true,
      value: 'cat',
    })
  })

  // A field and what its host is told of it are written one after the other, and
  // what shows the field can be worked out in between.
  test('says what the host was last told to who had read what it was told before', () => {
    const store = createStore()
    const shown = atom((get) => getHostValue(get, store, 'kind').value)
    tellHost(store, [{ field: KIND, name: 'kind', value: 'cat' }], PERSON)
    expect(store.get(shown)).toBe('cat')

    tellHost(store, [{ field: KIND, name: 'kind', value: undefined }], PERSON)
    expect(store.get(shown)).toBeUndefined()
  })

  // An emptied field stays empty however the host stores that, until the host
  // takes away what it stored: a reset.
  test('says that the host takes away the blank it was told of', () => {
    const store = createStore()
    store.set(hostValueAtom, { kind: 'dog' })
    const said = listen(store, ['kind'])
    tellHost(store, [{ field: KIND, name: 'kind', value: '' }], PERSON)
    said.length = 0
    store.set(hostValueAtom, { kind: null })
    expect(said).toEqual([])

    store.set(hostValueAtom, {})
    expect(said).toHaveLength(1)
    expect(readHostValue(store, 'kind').found).toBe(false)
  })

  // It answers nothing, so a value the form went through is its own word. What
  // it held it can write anew each time it renders the form.
  test('says all that a host which hears of no change hands, but what it held', () => {
    const store = createStore()
    const days = { field: DAYS, name: 'days' }
    const unheard = { by: 'user', isHeard: false } as const
    store.set(hostValueAtom, { days: ['mon'] })
    const said = listen(store, ['days'])
    tellHost(store, [{ ...days, value: ['tue'] }], unheard)
    tellHost(store, [{ ...days, value: ['wed'] }], unheard)
    expect(readHostValue(store, 'days').value).toEqual(['wed'])

    said.length = 0
    store.set(hostValueAtom, { days: ['mon'] })
    expect(said).toEqual([])

    store.set(hostValueAtom, { days: ['tue'] })
    expect(said).toEqual([['days', { value: ['tue'] }]])
  })

  test('says that a host which hears of no change has no rows', () => {
    const store = createStore()
    store.set(hostValueAtom, {})
    const said = listen(store, ['pets'])
    tellHost(store, [{ field: PETS, name: 'pets', value: [DOG, CAT] }], {
      by: 'event',
      isHeard: false,
    })
    said.length = 0

    store.set(hostValueAtom, { pets: [] })
    expect(said).toEqual([['pets', { value: [] }]])
  })

  test('knows who gave what the host holds until it holds something else', () => {
    const store = createStore()
    store.set(hostValueAtom, { kind: 'dog' })
    expect(readGiven(store, 'kind')).toEqual({ by: 'host', value: 'dog' })

    const rule = { by: 'event', isHeard: true } as const
    tellHost(store, [{ field: KIND, name: 'kind', value: 'cat' }], rule)
    expect(readGiven(store, 'kind')).toMatchObject({ by: 'event' })
    store.set(hostValueAtom, { kind: 'cat' })
    expect(readGiven(store, 'kind')).toMatchObject({ by: 'event' })

    store.set(hostValueAtom, { kind: 'cow' })
    expect(readGiven(store, 'kind')).toEqual({ by: 'host', value: 'cow' })
  })

  test('knows what somebody emptied for an empty text, however the host stores it', () => {
    const store = createStore()
    store.set(hostValueAtom, { kind: 'dog' })
    tellHost(store, [{ field: KIND, name: 'kind', value: '' }], PERSON)

    store.set(hostValueAtom, {})
    expect(readHostValue(store, 'kind').value).toBeUndefined()
    expect(readGiven(store, 'kind')).toMatchObject({ by: 'user', value: '' })
  })

  // A row a rule gives comes with fields it says nothing of.
  test("takes for the host's what it holds in a field nobody gave a value", () => {
    const store = createStore()
    const rule = { by: 'event', isHeard: true } as const
    const row = { field: KIND, name: 'pets.0.kind', value: undefined }
    tellHost(store, [{ field: PETS, name: 'pets', value: [{}] }, row], rule)
    store.set(hostValueAtom, { pets: [{}] })

    store.set(hostValueAtom, { pets: [{ kind: '' }] })
    expect(readGiven(store, 'pets.0.kind')).toEqual({ by: 'host', value: '' })
  })

  // A host that keeps lists whole and names every field makes the row of the
  // first field it is told of, and names the rest of it on the way.
  test('says nothing of a field the host only names as it makes its row', () => {
    const store = createStore()
    const NOTE: Field = { label: 'Note', name: 'note', type: 'input/text' }
    store.set(hostValueAtom, {})
    const said = listen(store, ['pets.0.note'])
    for (const [field, value] of [
      [KIND, 'dog'],
      [NOTE, 'Sleeps'],
    ] as const) {
      tellHost(store, [{ field, name: `pets.0.${field.name}`, value }], PERSON)
    }
    said.length = 0

    store.set(hostValueAtom, { pets: [{ kind: 'dog', note: undefined }] })
    expect(said).toEqual([])
  })

  // One that keeps every name apart may have the field and no row.
  test('says nothing of a field the host goes on having without its row', () => {
    const store = createStore()
    store.set(hostValueAtom, { 'pets.0.kind': 'dog' })
    const said = listen(store, ['pets.0.kind'])
    const typed = { field: KIND, name: 'pets.0.kind', value: 'cat' }
    tellHost(store, [typed], PERSON)
    said.length = 0

    store.set(hostValueAtom, { 'pets.0.kind': 'dog', title: 'Ana' })
    store.set(hostValueAtom, { 'pets.0.kind': 'cat', title: 'Ana' })
    expect(said).toEqual([])
  })

  // Taking a row out and adding one leaves as many: the answers look the same
  // in the list, and not in what its rows hold.
  test('says which rows the host has once it has answered them all, one by one', () => {
    const store = createStore()
    store.set(hostValueAtom, { pets: [DOG, CAT] })
    const said = listen(store, ['pets', 'pets.0.kind', 'pets.1.kind'])
    tellRemoval(store, [CAT])
    tellAddition(store, [CAT, {}])
    tellRemoval(store, [{}])
    tellAddition(store, [{}, {}])
    said.length = 0

    for (const pets of [[CAT], [CAT, {}], [{}]]) {
      store.set(hostValueAtom, { pets: pets.map((row) => ({ ...row })) })
      expect(said).toEqual([])
    }

    store.set(hostValueAtom, { pets: [{}, {}] })
    expect(said).toEqual([['pets', { value: [{}, {}] }]])

    store.set(hostValueAtom, { pets: [CAT, {}] })
    expect(said).toContainEqual(['pets.0.kind', { value: 'cat' }])
  })

  test('says that the host takes a row back once it has answered all at once', () => {
    const store = createStore()
    store.set(hostValueAtom, { pets: [DOG, CAT] })
    const said = listen(store, ['pets', 'pets.0.kind', 'pets.1.kind'])
    tellRemoval(store, [CAT])
    tellAddition(store, [CAT, {}])
    said.length = 0
    store.set(hostValueAtom, { pets: [{ ...CAT }, {}] })
    expect(said).toEqual([['pets', { value: [CAT, {}] }]])

    store.set(hostValueAtom, { pets: [{ ...CAT }] })
    expect(said).toContainEqual(['pets', { value: [CAT] }])
  })

  // The list is answered before the name in its row, which still holds what the
  // row that is gone had.
  test('says nothing of a row while a host that keeps every name apart answers a removal', () => {
    const store = createStore()
    const [before, after] = [[DOG, CAT], [CAT]]
    const names = { 'pets.0.kind': 'dog', 'pets.1.kind': 'cat' }
    store.set(hostValueAtom, { ...names, pets: before })
    const said = listen(store, ['pets', 'pets.0.kind'])
    tellRemoval(store, after)
    said.length = 0

    const gone = { ...names, 'pets.1.kind': undefined }
    store.set(hostValueAtom, { ...gone, pets: before })
    store.set(hostValueAtom, { ...gone, pets: after })
    store.set(hostValueAtom, { ...gone, 'pets.0.kind': 'cat', pets: after })
    expect(said).toEqual([['pets', { value: after }]])
  })

  // A list that takes its rows from the host has the last word on what they
  // hold.
  test('says what is in the rows of a list before the list itself', () => {
    const store = createStore()
    store.set(hostValueAtom, { pets: [{ kind: 'dog' }] })
    const said = listen(store, ['pets', 'pets.0.kind'])
    store.set(hostValueAtom, { pets: [{ kind: 'cat' }, { kind: 'cow' }] })

    expect(said.map(([name]) => name)).toEqual(['pets.0.kind', 'pets'])
  })
})

// What a list tells the host once its first row is removed: the last position
// has no row, and every other has the one that was below it.
function tellRemoval(store: Store, pets: Pets) {
  tellHost(store, [{ ...kindAt(pets, pets.length), isMoved: true }], PERSON)
  tellHost(
    store,
    [
      { field: PETS, name: 'pets', value: pets },
      ...pets.map((_, at) => ({ ...kindAt(pets, at), isMoved: true })),
    ],
    PERSON
  )
}

// The same once a row is added after the others.
function tellAddition(store: Store, pets: Pets) {
  const last = pets.length - 1
  tellHost(
    store,
    [
      { field: PETS, name: 'pets', value: pets },
      ...pets.map((_, at) => ({ ...kindAt(pets, at), isMoved: at === last })),
    ],
    PERSON
  )
}

function kindAt(pets: Pets, at: number) {
  return { field: KIND, name: `pets.${at}.kind`, value: pets[at]?.kind }
}

// Everything the entries of `names` come to hold from now on, in order.
function listen(store: Store, names: string[]) {
  const said: Array<[name: string, word: unknown]> = []
  for (const name of names) {
    const entry = hostEntryAtom(store, name)
    store.sub(entry, () => said.push([name, store.get(entry)]))
  }
  return said
}
