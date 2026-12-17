import { describe, expect, test } from 'vitest'
import {
  readEcho,
  rememberReport,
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
})
