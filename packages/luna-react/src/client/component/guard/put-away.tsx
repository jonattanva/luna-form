import { Activity } from 'react'
import { PUT_AWAY } from '../../lib/put-away'

/**
 * What `advanced.keepValue` promises: a field hidden is put away rather than
 * dropped. It stays mounted, so its own state is there when it is shown again.
 *
 * Mounted is not the same as present, and `Activity` is what keeps the two
 * apart. Hidden, it keeps the state and the DOM and tears the effects down --
 * and an effect is what puts a field in the form: its schema for the submit,
 * its handle for the agent tools, its errors. Those go exactly as they went
 * when a hidden field was unmounted, so what is validated, what an agent reads
 * and what a rule clears are what they were. The component's own effects stop
 * too, so nothing it does on its own runs while nobody can see it.
 *
 * The element around it is the one thing that is not the field's. It is drawn
 * as if it were not there (`display: contents`), so the field keeps its place
 * in a grid, and hidden it carries the `hidden` attribute synchronously -- an
 * `Activity` that is hidden renders what is inside it later, at low priority --
 * which is what a column reads to know it has nothing left to show, and what
 * the submit reads to leave the field out of `FormData`.
 *
 * Only for a slot that keeps its value: the decision has to be the same on
 * every render, or the element appearing would remount the field and lose the
 * very state it is here to keep. And only once that slot has been shown: one
 * hidden from the start has no state yet, and stays out of the page until it
 * is first shown. See `usePutAway`.
 */
export function PutAway({
  children,
  hidden,
}: Readonly<{ children: React.ReactNode; hidden: boolean }>) {
  return (
    <div
      data-slot={PUT_AWAY}
      hidden={hidden}
      style={{ display: hidden ? 'none' : 'contents' }}
    >
      <Activity mode={hidden ? 'hidden' : 'visible'}>{children}</Activity>
    </div>
  )
}
