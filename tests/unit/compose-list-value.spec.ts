import { describe, expect, test } from 'vitest'
import type { Field, List } from '@/packages/luna-core/src/type'
import {
  composeListValue,
  rowEntries,
  type RowEntry,
} from '@/packages/luna-react/src/client/lib/compose-list-value'

const ITEMS = listOf('items', textOf('value'))
const GROUPS = listOf('groups', textOf('label'), listOf('checks', textOf('v')))

const A = { value: 'A' }
const B = { value: 'B' }
const C = { value: 'C' }
const X = { value: 'X' }
const Y = { value: 'Y' }

// What a list tells a consumer about its positional names when its rows are
// rewritten. A consumer that keeps every report in one record holds each leaf
// under `items.<position>.<leaf>` as well as inside the list's array, so every
// name a removal or an assignment can have left out of date has to come back:
// with what its position holds now, or `undefined` where no row is left.
//
// And what the list says its own rows hold.
describe('what a list reports of its rows', () => {
  test('should move every row after a removed first row up one position', () => {
    const entries = rowEntries(
      ITEMS,
      'items',
      { items: [0, 1, 2], rows: [A, B, C] },
      { items: [1, 2], rows: [B, C] }
    )

    expect(entries.map(brief)).toEqual([
      ['items.0.value', 'B', 'moved'],
      ['items.1.value', 'C', 'moved'],
      ['items.2.value', undefined, 'gone'],
    ])
  })

  test('should tell the rows before a removed one from the ones after it', () => {
    const entries = rowEntries(
      ITEMS,
      'items',
      { items: [0, 1, 2], rows: [A, B, C] },
      { items: [0, 2], rows: [A, C] }
    )

    expect(entries.map(brief)).toEqual([
      ['items.0.value', 'A', 'same'],
      ['items.1.value', 'C', 'moved'],
      ['items.2.value', undefined, 'gone'],
    ])
  })

  test('should empty every position a shrinking assignment leaves', () => {
    const entries = rowEntries(
      ITEMS,
      'items',
      { items: [0, 1, 2], rows: [A, B, C] },
      { items: [0], rows: [X] }
    )

    expect(entries.map(brief)).toEqual([
      ['items.0.value', 'X', 'same'],
      ['items.1.value', undefined, 'gone'],
      ['items.2.value', undefined, 'gone'],
    ])
  })

  test('should reach the new positions of a growing assignment', () => {
    const entries = rowEntries(
      ITEMS,
      'items',
      { items: [0], rows: [A] },
      { items: [0, 1], rows: [X, Y] }
    )

    expect(entries.map(brief)).toEqual([
      ['items.0.value', 'X', 'same'],
      ['items.1.value', 'Y', 'moved'],
    ])
  })

  test('should name every field of a row, one it says nothing of included', () => {
    const pets = listOf('pets', textOf('kind'), textOf('note'))
    const entries = rowEntries(
      pets,
      'pets',
      { items: [0], rows: [{ kind: 'dog' }] },
      { items: [0, 1], rows: [{ kind: 'dog' }, { note: 'a' }] }
    )

    expect(entries.map(({ name, value }) => [name, value])).toEqual([
      ['pets.0.kind', 'dog'],
      ['pets.0.note', undefined],
      ['pets.1.kind', undefined],
      ['pets.1.note', 'a'],
    ])
  })

  test('should spell a list inside a row out down to its own leaves', () => {
    const first = { checks: [{ v: 'a' }, { v: 'b' }], label: 'G1' }
    const second = { checks: [{ v: 'c' }], label: 'G2' }
    const entries = rowEntries(
      GROUPS,
      'groups',
      { items: [0, 1], rows: [first, second] },
      { items: [1], rows: [second] }
    )

    expect(entries.map(brief)).toEqual([
      ['groups.0.label', 'G2', 'moved'],
      ['groups.0.checks', [{ v: 'c' }], 'moved'],
      ['groups.0.checks.0.v', 'c', 'moved'],
      ['groups.0.checks.1.v', undefined, 'gone'],
      ['groups.1.label', undefined, 'gone'],
      ['groups.1.checks', undefined, 'gone'],
      ['groups.1.checks.0.v', undefined, 'gone'],
    ])
  })

  test('should leave a list inside a row that stays where it was', () => {
    const row = { checks: [{ v: 'a' }], label: 'G1' }
    const rows = { items: [0], rows: [row] }

    expect(rowEntries(GROUPS, 'groups', rows, rows).map(brief)).toEqual([
      ['groups.0.label', 'G1', 'same'],
      ['groups.0.checks', [{ v: 'a' }], 'same'],
      ['groups.0.checks.0.v', 'a', 'same'],
    ])
  })

  // A chips field reports its selection as one array, so the array is the
  // value and nothing inside it is a name.
  test('should keep an array of values whole', () => {
    const colors: Field = { label: 'Colors', name: 'colors', type: 'chips' }
    const entries = rowEntries(
      listOf('items', colors),
      'items',
      { items: [0], rows: [{ colors: ['red', 'blue'] }] },
      { items: [0], rows: [{ colors: ['red'] }] }
    )

    expect(entries.map(brief)).toEqual([['items.0.colors', ['red'], 'same']])
  })

  test('should prefix every name with the positional name it is given', () => {
    const entries = rowEntries(
      listOf('checks', textOf('v')),
      'groups.1.checks',
      { items: [0], rows: [{ v: 'a' }] },
      { items: [], rows: [] }
    )

    expect(entries.map(({ name }) => name)).toEqual(['groups.1.checks.0.v'])
  })

  // Members every object inherits.
  test.each(['constructor', 'hasOwnProperty', 'toString', 'valueOf'])(
    'should report nothing for %s in a row that is gone',
    (name) => {
      const entries = rowEntries(
        listOf('items', textOf(name)),
        'items',
        { items: [0], rows: [{ [name]: 'a' }] },
        { items: [], rows: [] }
      )

      expect(entries.map(brief)).toEqual([
        [`items.0.${name}`, undefined, 'gone'],
      ])
    }
  )

  // The atom has a row by its id, and the host by its position.
  test('should ask the host only for what the form has no value of', () => {
    const list = { items: [2, 1], leafNames: ['kind', 'note'] }
    const values = { 'pets.1.kind': '', 'pets.2.note': 'a' }
    const host: Record<string, unknown> = {
      'pets.0.kind': 'dog',
      'pets.1.kind': 'cat',
      'pets.1.note': 'b',
    }

    expect(
      composeListValue({ name: 'pets', path: 'pets' }, list, {
        mounted: {},
        readHost: (path) => host[path],
        values,
      })
    ).toEqual([
      { kind: 'dog', note: 'a' },
      { kind: '', note: 'b' },
    ])
  })

  test('should read a list inside a row from the one on screen', () => {
    const groups = { items: [4], leafNames: ['label', 'checks'] }
    const checks = { items: [7, 3], leafNames: ['v'] }

    expect(
      composeListValue({ name: 'groups', path: 'groups' }, groups, {
        mounted: { 'groups.4.checks': checks },
        readHost: (path) => path,
        values: { 'groups.4.checks': [{ v: 'old' }], 'groups.4.label': 'G' },
      })
    ).toEqual([
      {
        checks: [{ v: 'groups.0.checks.0.v' }, { v: 'groups.0.checks.1.v' }],
        label: 'G',
      },
    ])
  })
})

function textOf(name: string): Field {
  return { label: name, name, type: 'input/text' }
}

function listOf(name: string, ...fields: Array<Field | List>): List {
  return { fields, name, type: 'list' }
}

function brief({ isGone, isMoved, name, value }: RowEntry) {
  const where = isMoved ? 'moved' : 'same'
  return [name, value, isGone ? 'gone' : where]
}
