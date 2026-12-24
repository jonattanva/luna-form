import { createStore } from 'jotai'
import { describe, expect, test } from 'vitest'
import {
  findAnswered,
  forgetReports,
  isEchoOf,
  noteReport,
  readEcho,
  rememberReport,
  settleReports,
  takeEcho,
} from '@/packages/luna-react/src/client/lib/late-echo'

const same = (reported: string, handed: string) => reported === handed

// What a field or a list makes of a value its host hands back, read against
// the reports the host has not handed back yet.
describe('late echo', () => {
  test('passes over an older report and every one before it', () => {
    expect(readEcho(['a', 'ab', 'abc'], 'ab', same)).toEqual({
      late: true,
      unechoed: ['abc'],
    })
  })

  test('takes the latest report as the host caught up', () => {
    expect(readEcho(['a', 'ab'], 'ab', same)).toEqual({
      late: false,
      unechoed: [],
    })
  })

  test('takes a value never reported as the host its own', () => {
    expect(readEcho(['a', 'ab'], 'x', same)).toEqual({
      late: false,
      unechoed: [],
    })
  })

  test('takes the oldest match when a value was reported twice', () => {
    expect(readEcho(['a', '', 'a', 'ab'], 'a', same)).toEqual({
      late: true,
      unechoed: ['', 'a', 'ab'],
    })
  })

  test('forgets the oldest report past sixty-four, which then reads as the host its own', () => {
    const unechoed: number[] = []
    for (let count = 0; count <= 64; count++) {
      rememberReport(unechoed, count)
    }

    expect(unechoed).toHaveLength(64)
    expect(readEcho(unechoed, 0, Object.is).late).toBe(false)
    expect(readEcho(unechoed, 1, Object.is).late).toBe(true)
  })

  test('takes a blank for the one reported, however the host stores it', () => {
    for (const reported of ['', undefined, [], ['', '']]) {
      for (const handed of ['', null, undefined, []]) {
        expect(isEchoOf(reported, handed)).toBe(true)
      }
      expect(isEchoOf(reported, 'a')).toBe(false)
      expect(isEchoOf('a', reported)).toBe(false)
    }
  })

  test('tells the rows of a list by what the list keeps in them', () => {
    const reported = [{ kind: 'dog', note: '' }, { kind: 'cat' }]

    expect(
      isEchoOf(reported, [
        { id: 7, kind: 'dog', note: null },
        { id: 8, kind: 'cat' },
      ])
    ).toBe(true)
    expect(isEchoOf(reported, [{ kind: 'dog' }])).toBe(false)
    expect(isEchoOf(reported, [{ kind: 'dog' }, { kind: 'cow' }])).toBe(false)
  })

  test('keeps what each field reported apart from the rest of the form', () => {
    const store = createStore()
    for (const value of ['c', 'cat']) {
      noteReport(store, 'pets.10.kind', { value })
    }
    for (const value of ['d', 'dog']) {
      noteReport(store, 'pets.0.kind', { value })
    }

    expect(takeEcho(store, 'pets.0.kind', 'c')).toBe(false)
    expect(takeEcho(createStore(), 'pets.10.kind', 'c')).toBe(false)
    expect(takeEcho(store, 'pets.10.kind', 'c')).toBe(true)
  })

  test('forgets what was reported in a row, and in no other', () => {
    const store = createStore()
    for (const name of ['pets.1.kind', 'pets.1.toys.0.name', 'pets.10.kind']) {
      noteReport(store, name, { value: 'a' })
      noteReport(store, name, { value: 'ab' })
    }
    forgetReports(store, 'pets.1')

    expect(takeEcho(store, 'pets.1.kind', 'a')).toBe(false)
    expect(takeEcho(store, 'pets.1.toys.0.name', 'a')).toBe(false)
    expect(takeEcho(store, 'pets.10.kind', 'a')).toBe(true)
  })

  // The host answers the list and the field holds what it did, so the field
  // hears nothing of it. What it reports itself always waits for its answer.
  test('lets go of what a list said of a field once the list is answered', () => {
    const store = createStore()
    let isWaiting = true
    const said = { isWaiting: () => isWaiting, value: ['mon'] }

    noteReport(store, 'days', said)
    settleReports(store, 'days', ['mon'])
    noteReport(store, 'days', { value: ['mon', 'tue'] })
    expect(takeEcho(store, 'days', ['mon'])).toBe(true)

    noteReport(store, 'days', said)
    isWaiting = false
    settleReports(store, 'days', ['mon'])
    noteReport(store, 'days', { value: ['tue'] })
    expect(takeEcho(store, 'days', ['mon'])).toBe(false)
  })

  // A host that has answered the list and not yet the field's own name in it.
  test('waits for a field the host still holds something else for', () => {
    const store = createStore()
    noteReport(store, 'pets.1.kind', { isWaiting: () => false, value: 'cat' })
    settleReports(store, 'pets.1.kind', 'dog')
    noteReport(store, 'pets.1.kind', { value: 'cats' })

    expect(takeEcho(store, 'pets.1.kind', 'cat')).toBe(true)
  })

  // One row removed and one added: as many rows, and not the same ones.
  test('tells which rows the host hands by what they hold', () => {
    const before = {
      items: [0, 1],
      rows: [{ kind: 'dog' }, { kind: 'cat' }],
      until: [{ kind: 'dog' }, { kind: 'cow' }],
    }
    const one = { items: [1], rows: [{ kind: 'cow' }] }
    const after = { items: [1, 2], rows: [{ kind: 'cow' }, { kind: '' }] }
    const unechoed = [before, one, after]

    expect(findAnswered(unechoed, before.rows, 2)).toEqual([before])
    // Typed in after it was reported, and handed back with that.
    expect(findAnswered(unechoed, before.until, 2)).toEqual([before])
    expect(findAnswered(unechoed, one.rows, 1)).toEqual([one])
    expect(findAnswered(unechoed, [{ kind: 'cow' }, {}], 2)).toEqual([after])
    expect(findAnswered(unechoed, [], 0)).toEqual([])
  })

  test('gives every report the host can be handing when nothing tells them apart', () => {
    const before = { items: [0, 1], rows: [{ kind: '' }, { kind: '' }] }
    const after = { items: [1, 2], rows: [{ kind: '' }, { kind: '' }] }

    expect(findAnswered([before, after], [{}, {}], 2)).toEqual([before, after])
  })
})
