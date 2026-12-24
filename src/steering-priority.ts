/**
 * The priority of a message sent while Claude Code is working.
 *
 * - `now`: Claude Code takes it in at once. It aborts the generation, or moves
 *   a foreground tool call to the background.
 * - `later`: while a permission or elicitation is open, the message waits for
 *   the running cycle to end. A `now` would cancel the open request.
 */
export function steeringPriority(hasOpenRequests: boolean, _interrupt = false): "now" | "later" {
  return hasOpenRequests ? "later" : "now";
}
