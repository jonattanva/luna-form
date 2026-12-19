import { useCallback, useLayoutEffect, useRef } from 'react'
import { useLatest } from './use-latest'

type Pending = Readonly<{
  callback: () => void
  keeps: () => boolean
  timeout: ReturnType<typeof setTimeout>
}>

/**
 * One callback at a time after a delay: a new one takes the place of the one
 * still waiting.
 *
 * A field that leaves the screen does not drop the one waiting -- the rules a
 * change owes once the typing stops -- but runs it at once, when `keeps` says
 * what it was waiting to act on is still in the form: a form taken down by its
 * host keeps what was typed, a row removed takes it away. A layout effect's
 * cleanup, because those run before any passive one of the tree that is going,
 * so every field the callback writes or names is still registered and holds
 * its value.
 */
export function useTimeout(keeps: () => boolean) {
  const pendingRef = useRef<Pending>(null)
  const keepsRef = useLatest(keeps)

  useLayoutEffect(() => {
    return () => {
      const pending = pendingRef.current
      if (!pending) {
        return
      }

      clearTimeout(pending.timeout)
      pendingRef.current = null
      if (pending.keeps()) {
        pending.callback()
      }
    }
  }, [])

  const setTimeoutRef = useCallback(
    (callback: () => void, delay: number) => {
      if (pendingRef.current) {
        clearTimeout(pendingRef.current.timeout)
      }

      const timeout = setTimeout(() => {
        pendingRef.current = null
        callback()
      }, delay)
      pendingRef.current = { callback, keeps: keepsRef.current, timeout }
    },
    [keepsRef]
  )

  return setTimeoutRef
}
