import type { Query } from "@anthropic-ai/claude-agent-sdk";

/** The receipt of an interrupt. `cancelled_loop_wakeups` counts the pending
 *  `ScheduleWakeup` timers that it cancelled. */
type InterruptReceipt =
  | (NonNullable<Awaited<ReturnType<Query["interrupt"]>>> & { cancelled_loop_wakeups?: number })
  | undefined;

/**
 * Whether a `session/cancel` asks to cancel the session's pending
 * `ScheduleWakeup` timers too, with `_meta.cancel.scheduledWakeups: true`.
 * Without it they stay, and fire after the cancel. Cron jobs stay either way.
 */
export function cancelsScheduledWakeups(meta: unknown): boolean {
  return (
    (meta as { cancel?: { scheduledWakeups?: unknown } } | null | undefined)?.cancel
      ?.scheduledWakeups === true
  );
}

/**
 * `Query.interrupt` with the options that its public type leaves out. The SDK
 * forwards both to Claude Code. `cancelQueued` cancels the prompts that Claude
 * Code has not started. `cancelLoopWakeups` cancels the pending
 * `ScheduleWakeup` timers; Claude Code marks it internal, so a CLI without it
 * ignores it and reports no count.
 */
export function interruptWithOptions(
  query: Query,
  options: { cancelQueued?: boolean; cancelLoopWakeups?: boolean },
): Promise<InterruptReceipt> {
  const interrupt = query.interrupt as (options: object) => Promise<InterruptReceipt>;
  return interrupt.call(query, options);
}

/**
 * The update that tells the client how many timers the cancel ended, so it can
 * stop listing them. None when the receipt reports no cancelled timer.
 */
export function cancelledWakeupsUpdate(receipt: InterruptReceipt) {
  const count = receipt?.cancelled_loop_wakeups;
  return count
    ? {
        sessionUpdate: "session_info_update" as const,
        _meta: { cancel: { cancelledScheduledWakeups: count } },
      }
    : undefined;
}
