import { useState } from 'react'

/**
 * Whether a slot is in the page: on screen, or put away (see `PutAway`).
 *
 * A slot that does not keep its value is in the page while it is shown and
 * nowhere while it is hidden, as it always was.
 *
 * One that does is put away rather than dropped, but only once it has been
 * shown. Until then it has no state of its own to keep -- nothing has run in it
 * -- so mounting it hidden would be work for nothing: a form whose fields start
 * hidden would build every one of them, schema included, before anybody asked
 * for one. Measured on fifty such fields, that was fifty renders and fifty
 * schemas on mount against none.
 *
 * Whether it has been shown is state and not a ref, because it decides what
 * renders; it is set while rendering, the one time it turns, so the commit
 * that shows the slot is the one that mounts it. Only a slot that keeps its
 * value sets it: for any other the answer does not depend on it, and setting
 * it would render the slot twice the first time it is shown.
 */
export function usePutAway(hidden: boolean, keepValue: boolean): boolean {
  const [shown, setShown] = useState(!hidden)
  if (keepValue && !hidden && !shown) {
    setShown(true)
  }

  return !hidden || (keepValue && shown)
}
