import { describe, expect, test } from 'vitest'
import {
  positionalEntries,
  rowEntries,
} from '@/packages/luna-react/src/client/lib/compose-list-value'

// What a list tells a consumer about its positional names when its rows are
// rewritten. A consumer that keeps every report in one record holds each leaf
// under `items.<position>.<leaf>` as well as inside the list's array, so every
// name a removal or an assignment can have left out of date has to come back:
// with what its position holds now, or `undefined` where no row is left.
//
// And what it says of each field in those rows, by the name the store has the
// field under, which is what the host hands back to the field.
describe('what a list reports of its rows', () => {
  const A = { value: 'A' }
  const B = { value: 'B' }
  const C = { value: 'C' }
  const X = { value: 'X' }
  const Y = { value: 'Y' }

  test('should move every row after a removed first row up one position', () => {
    expect(positionalEntries('items', 0, [A, B, C], [B, C])).toEqual([
      { name: 'items.0.value', value: 'B' },
      { name: 'items.1.value', value: 'C' },
      { name: 'items.2.value', value: undefined },
    ])
  })

  test('should leave the rows before a removed one alone', () => {
    expect(positionalEntries('items', 1, [A, B, C], [A, C])).toEqual([
      { name: 'items.1.value', value: 'C' },
      { name: 'items.2.value', value: undefined },
    ])
  })

  test('should empty every position a shrinking assignment leaves', () => {
    expect(positionalEntries('items', 0, [A, B, C], [X])).toEqual([
      { name: 'items.0.value', value: 'X' },
      { name: 'items.1.value', value: undefined },
      { name: 'items.2.value', value: undefined },
    ])
  })

  test('should reach the new positions of a growing assignment', () => {
    expect(positionalEntries('items', 0, [A], [X, Y])).toEqual([
      { name: 'items.0.value', value: 'X' },
      { name: 'items.1.value', value: 'Y' },
    ])
  })

  // What the consumer holds is not necessarily what the list last said, so a
  // position whose value did not change is reported all the same.
  test('should report a position that did not change', () => {
    expect(positionalEntries('items', 0, [A, B], [A, B])).toEqual([
      { name: 'items.0.value', value: 'A' },
      { name: 'items.1.value', value: 'B' },
    ])
  })

  test('should name the leaves of either row when only one has them', () => {
    expect(positionalEntries('items', 0, [{}, C], [C])).toEqual([
      { name: 'items.0.value', value: 'C' },
      { name: 'items.1.value', value: undefined },
    ])
  })

  test('should report a leaf worth undefined', () => {
    const empty = { value: undefined }
    expect(positionalEntries('items', 0, [empty], [empty])).toEqual([
      { name: 'items.0.value', value: undefined },
    ])
  })

  test('should spell a list inside a row out down to its own leaves', () => {
    const first = { label: 'G1', checks: [{ v: 'a' }, { v: 'b' }] }
    const second = { label: 'G2', checks: [{ v: 'c' }] }

    expect(positionalEntries('groups', 0, [first, second], [second])).toEqual([
      { name: 'groups.0.label', value: 'G2' },
      { name: 'groups.0.checks', value: [{ v: 'c' }] },
      { name: 'groups.0.checks.0.v', value: 'c' },
      { name: 'groups.0.checks.1.v', value: undefined },
      { name: 'groups.1.label', value: undefined },
      { name: 'groups.1.checks', value: undefined },
      { name: 'groups.1.checks.0.v', value: undefined },
    ])
  })

  // A chips field reports its selection as one array, so the array is the
  // value and nothing inside it is a name.
  test('should keep an array of values whole', () => {
    const before = { colors: ['red', 'blue'] }
    const after = { colors: ['red'] }

    expect(positionalEntries('items', 0, [before], [after])).toEqual([
      { name: 'items.0.colors', value: ['red'] },
    ])
  })

  test('should prefix every name with the positional name it is given', () => {
    expect(positionalEntries('groups.1.checks', 0, [{ v: 'a' }], [])).toEqual([
      { name: 'groups.1.checks.0.v', value: undefined },
    ])
  })

  test('should report nothing from a position past both lists', () => {
    expect(positionalEntries('items', 2, [A, B], [A])).toEqual([])
  })

  // Audit SEC-ED1: a field called like a member every object inherits is
  // reported with that member, a function, where the row is gone. Drop .fails
  // once fixed.
  test.fails.each(['constructor', 'hasOwnProperty', 'toString', 'valueOf'])(
    'should report nothing for %s in a row that is gone',
    (name) => {
      expect(positionalEntries('items', 0, [{ [name]: 'a' }], [])).toEqual([
        { name: `items.0.${name}`, value: undefined },
      ])
    }
  )

  test('should name each field by the id of its row, blank ones too', () => {
    const list = { items: [3, 1], leafNames: ['kind', 'note'] }

    expect(
      rowEntries('pets', list, [{ kind: 'dog' }, { note: 'a' }], {})
    ).toEqual([
      ['pets.3.kind', 'dog'],
      ['pets.3.note', undefined],
      ['pets.1.kind', undefined],
      ['pets.1.note', 'a'],
    ])
  })

  test('should go down through the lists on screen inside a row', () => {
    const groups = { items: [0, 2], leafNames: ['label', 'checks'] }
    const rows = [
      { label: 'G1', checks: [{ v: 'a' }] },
      { label: 'G2', checks: [{ v: 'b' }, { v: 'c' }] },
    ]
    const mounted = { 'groups.2.checks': { items: [4, 5], leafNames: ['v'] } }

    expect(rowEntries('groups', groups, rows, mounted)).toEqual([
      ['groups.0.label', 'G1'],
      ['groups.0.checks', [{ v: 'a' }]],
      ['groups.2.label', 'G2'],
      ['groups.2.checks.4.v', 'b'],
      ['groups.2.checks.5.v', 'c'],
    ])
  })
})
