// The slot of the element a field is put away in. See `PutAway`.
export const PUT_AWAY = 'put-away'

/**
 * Whether a control is in a slot that is put away: a host's script, a test or
 * the submit asking whether what it found by `name` is on screen.
 */
export function isPutAway(element: Element): boolean {
  return element.closest(`[data-slot="${PUT_AWAY}"][hidden]`) !== null
}
