import type { MessageEntry, ThreadState } from "@particle-academy/fancy-chat-js";

/** The human's messages waiting behind a running turn, oldest first. */
export function queuedMessages(state: ThreadState): MessageEntry[] {
  return state.messages.filter((m) => m.delivery === "queued" && !m.retracted);
}
