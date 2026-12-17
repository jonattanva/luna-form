/**
 * How many reports are remembered while the host has not handed any back. A
 * host that takes reports and never echoes them would otherwise grow the list
 * for as long as the user goes on.
 */
const MAX_UNECHOED = 64

/** What the host handed back, read against what is still waiting for it. */
export type EchoReading<T> = Readonly<{
  late: boolean
  unechoed: T[]
}>

/**
 * Remembers a report the host may hand back later than the next one, dropping
 * the oldest once there are more than `MAX_UNECHOED`. A value dropped that way
 * and handed back afterwards reads as the host's own.
 */
export function rememberReport<T>(unechoed: T[], reported: T): void {
  unechoed.push(reported)
  if (unechoed.length > MAX_UNECHOED) {
    unechoed.shift()
  }
}

/**
 * Whether what the host handed back is the echo of a report already moved
 * past, and what is still waiting once it is read.
 *
 * A controlled host hands reports back in the order they were made, and how
 * soon depends on the host. So a report among those not handed back yet, older
 * than the latest, is the host catching up: it is passed over, with every
 * report before it. The latest itself means the host has caught up. Anything
 * else is the host's own -- a value never reported, or one reported before the
 * host last caught up, which is what an undo hands back -- and starts the count
 * again.
 *
 * The oldest match is the one taken: reports `a`, ``, `a` pass over the echoes
 * of the first `a` and of ``, and the echo of the last `a` is the host caught
 * up.
 */
export function readEcho<T>(
  unechoed: readonly T[],
  handed: T,
  same: (reported: T, handed: T) => boolean
): EchoReading<T> {
  const at = unechoed.findIndex((reported) => same(reported, handed))

  if (at === -1 || at === unechoed.length - 1) {
    return { late: false, unechoed: [] }
  }

  return { late: true, unechoed: unechoed.slice(at + 1) }
}
