import { describe, expect, test } from 'vitest'
import type { Field, List } from '@/packages/luna-core/src/type'
import type { ListRows } from '@/packages/luna-react/src/client/lib/compose-list-value'
import {
  addReport,
  findAnswered,
  hear,
  isEchoOf,
  isSameRows,
  withoutMadeRows,
  type Told,
} from '@/packages/luna-react/src/client/lib/late-echo'

const KIND: Field = { label: 'Kind', name: 'kind', type: 'input/text' }
const DAYS: Field = { label: 'Days', name: 'days', type: 'chips' }
const PETS: List = { fields: [KIND], name: 'pets', type: 'list' }

const UNNAMED = { found: false, value: undefined }

// The first thing a host that listens is told.
const FIRST = { isHeard: true, order: 1 }

// What a field or a list makes of a value its host hands, read against what the
// host was told of it and is yet to answer.
describe('late echo', () => {
  test('takes an older report, and every one before it, as answered', () => {
    const told = tell(KIND, 'dog', ['c', 'ca', 'cat'])

    expect(awaited(hear(told, named('ca')))).toEqual(['cat'])
  })

  test('takes the latest report as the host caught up', () => {
    const told = tell(KIND, 'dog', ['c', 'cat'])

    expect(awaited(hear(told, named('cat')))).toEqual([])
  })

  test('takes a value the host was never told as its own word', () => {
    expect(hear(tell(KIND, 'dog', ['c', 'cat']), named('cow'))).toBeUndefined()
  })

  test('takes a value from before the last answer as its own word, as an undo hands back', () => {
    const told = tell(KIND, 'dog', ['c', 'ca', 'cat'])
    const left = hear(told, named('ca'))

    expect(left && hear(left, named('c'))).toBeUndefined()
    expect(left && hear(left, named('dog'))).toBeUndefined()
  })

  test('takes the oldest of two reports that are the same', () => {
    const told = tell(KIND, 'dog', ['c', '', 'c', 'ca'])

    expect(awaited(hear(told, named('c')))).toEqual(['', 'c', 'ca'])
  })

  test('remembers sixty-four things of a field, where the host is among them', () => {
    const told = tell(
      KIND,
      'dog',
      Array.from({ length: 100 }, (_, at) => `cat ${at}`)
    )

    expect(told.known).toHaveLength(64)
    expect(hear(told, named('dog'))).toEqual(told)
    expect(hear(told, named('cat 0'))).toBeUndefined()
    expect(awaited(hear(told, named('cat 98')))).toEqual(['cat 99'])
  })

  // A host that has not answered hands the very same again. A copy is another
  // record, put there by the host.
  test('takes what the host held already for no news only when it is the very same', () => {
    const days = ['mon']
    const told = tell(DAYS, days, [['mon', 'tue']])

    expect(hear(told, named(days))).toEqual(told)
    expect(hear(told, named(['mon']))).toBeUndefined()
  })

  test('takes a copy of what another row had under the name for no news', () => {
    const report = { field: DAYS, isMoved: true, value: ['tue'] }
    const told = addReport(undefined, report, {
      ...FIRST,
      handed: named(['mon']),
    })

    expect(hear(told, named(['mon']))).toEqual(told)
  })

  test('hears a host that starts to name a field with nothing, not one that stops', () => {
    const [starts, stops] = [UNNAMED, named(undefined)].map((handed) =>
      addReport(undefined, { field: KIND, value: 'cat' }, { ...FIRST, handed })
    )

    expect(hear(starts, named(undefined))).toBeUndefined()
    expect(hear(stops, UNNAMED)).toEqual(stops)
  })

  test('takes a blank for the one the host was told, however it stores it', () => {
    for (const told of ['', null, undefined, [], ['', '']]) {
      for (const handed of ['', null, undefined, []]) {
        expect(isEchoOf(KIND, told, handed)).toBe(true)
      }
      expect(isEchoOf(KIND, told, 'cat')).toBe(false)
      expect(isEchoOf(KIND, 'cat', told)).toBe(false)
    }
  })

  // A rule gives a row its date the way the field writes one.
  test('takes a date for the one the host was told, however it is written', () => {
    const born: Field = {
      advanced: { format: 'dd/MM/yyyy' },
      name: 'born',
      type: 'input/date',
    }

    expect(isEchoOf(born, '15/06/2024', '15/06/2024')).toBe(true)
    expect(isEchoOf(born, '15/06/2024', '2024-06-15')).toBe(true)
    expect(isEchoOf(born, '2024-06-15', '15/06/2024')).toBe(true)
    expect(isEchoOf(born, '15/06/2024', '16/06/2024')).toBe(false)
  })

  test('tells the rows of a list by how many there are', () => {
    const rows = [{ kind: 'dog' }, { kind: 'cat' }]

    expect(isEchoOf(PETS, rows, [{ kind: 'dog', id: 7 }, {}])).toBe(true)
    expect(isEchoOf(PETS, rows, [{ kind: 'dog' }])).toBe(false)
    expect(isEchoOf(PETS, [], undefined)).toBe(true)
    expect(isEchoOf(PETS, rows, [undefined, { kind: 'cat' }])).toBe(true)
  })

  // A list shows blank rows its host has not got, and one that keeps lists whole
  // makes them as it answers what somebody typed in them. The rows it hands by
  // itself hold something else.
  test('leaves out the rows a host only makes to answer for a field', () => {
    const list = tellSince(3, PETS, undefined, [[{}, {}, { kind: 'dog' }, {}]])
    const third = tellSince(1, KIND, undefined, ['d', 'dog'])
    const fourth = tellSince(4, KIND, undefined, ['cat'])
    const read = (rows: unknown[]) =>
      withoutMadeRows([
        { handed: named(rows), name: 'pets', told: list },
        { handed: kindAt(rows, 2), name: 'pets.2.kind', told: third },
        { handed: kindAt(rows, 3), name: 'pets.3.kind', told: fourth },
      ])[0].handed.value

    expect(read([undefined, undefined, { kind: 'd' }])).toBeUndefined()
    expect(read([{}, {}, { kind: 'dog' }])).toBeUndefined()
    expect(read([{}, {}, { kind: 'cow' }])).toHaveLength(3)
    expect(read([{}, {}])).toHaveLength(2)
    expect(read([{}, {}, {}, { kind: 'cat' }])).toHaveLength(4)
  })

  test('goes on from where the host is by the time it is told of more', () => {
    const one = named([{ kind: 'dog' }])
    const told = addReport(
      tell(PETS, undefined, [[{}, {}, {}]]),
      { field: PETS, value: [{}, {}, {}, {}] },
      { ...FIRST, handed: one, order: 2 }
    )

    expect(hear(told, one)).toEqual(told)
    expect(hear(told, UNNAMED)).toBeUndefined()
    expect(awaited(hear(told, named([{}, {}, {}])))).toHaveLength(1)
  })

  // One row removed and one added: as many as there were, and only what they
  // hold says which of the two the host hands.
  test('reads how far the host has answered from all it was told of a list', () => {
    const [dog, cat] = [{ kind: 'dog' }, { kind: 'cat' }]
    const list = tell(PETS, [dog, cat], [[cat], [cat, {}]])
    const first = tell(KIND, 'dog', ['cat', 'cat'])
    const second = tell(KIND, 'cat', [undefined, undefined])
    const read = (rows: Array<{ kind?: string }>) =>
      findAnswered([
        { handed: named(rows), told: list },
        { handed: named(rows[0].kind), told: first },
        { handed: named(rows[1]?.kind), told: second },
      ])

    expect(read([dog, cat])).toBe(0)
    expect(read([cat])).toBe(1)
    expect(read([cat, {}])).toBe(2)
    expect(awaited(hear(list, named([cat, {}]), 2))).toEqual([])
  })

  test('knows the rows a list had by what they hold, lists in them included', () => {
    const size: Field = { ...KIND, defaultValue: 'M', name: 'size' }
    const list = { ...PETS, fields: [KIND, size, { ...PETS, name: 'pups' }] }
    const dog = { kind: 'dog', pups: [{ kind: 'pug' }], size: 'M' }
    const cat = { kind: '', pups: [], size: '' }
    const isSame = (...handed: object[]) =>
      isSameRows(list, [dog, cat], handed as ListRows)

    expect(isSame(dog, { kind: null, size: null })).toBe(true)
    // Nobody told the host of a field that is still on its default.
    expect(isSame({ ...dog, size: undefined }, cat)).toBe(true)
    expect(isSame({ ...dog, size: 'L' }, cat)).toBe(false)
    expect(isSame({ ...dog, kind: 'cow' }, cat)).toBe(false)
    expect(isSame({ ...dog, pups: [{ kind: 'mutt' }] }, cat)).toBe(false)
    expect(isSame({ ...dog, pups: [] }, cat)).toBe(false)
    expect(isSame(dog)).toBe(false)
    expect(isSame(dog, cat, cat)).toBe(false)
  })
})

// What the host hands of a name its record has.
function named(value: unknown) {
  return { found: true, value }
}

// What the host hands of a field in the row at a position.
function kindAt(rows: unknown[], at: number) {
  const row = rows[at] as { kind?: string } | undefined
  return row && 'kind' in row ? named(row.kind) : UNNAMED
}

// What the host was told, one report after another, while it went on holding
// `held`.
function tell(field: Field | List, held: unknown, values: unknown[]): Told {
  return tellSince(1, field, held, values)
}

// The same, the first of them after others.
function tellSince(
  order: number,
  field: Field | List,
  held: unknown,
  [first, ...rest]: unknown[]
): Told {
  const add = (told: Told | undefined, value: unknown, at: number) =>
    addReport(
      told,
      { field, value },
      { ...FIRST, handed: named(held), order: order + at }
    )
  return rest.reduce<Told>(
    (told, value, at) => add(told, value, at + 1),
    add(undefined, first, 0)
  )
}

// What the host is yet to answer.
function awaited(told: Told | undefined) {
  return told?.known.slice(1).map(({ value }) => value)
}
