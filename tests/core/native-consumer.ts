/*
 * What a native app writes, type-checked by graph.test.ts with no DOM types.
 * Never run. The import goes through the package's own exports map.
 */
import { createHttpTransport, createThreadStore, createTriggerRegistry, suggestionDraft, useAgentThread } from "@particle-academy/fancy-chat-ui/core";
import type { AgentThreadApi, ApprovalDecisionInput, ComposerDraft, QuestionAnswerInput, SendOutcome, ThreadStore } from "@particle-academy/fancy-chat-ui/core";

type IsAny<T> = 0 extends 1 & T ? true : false;
type Real<T extends false> = T;
export type NotAny = [
  Real<IsAny<AgentThreadApi["rows"]>>,
  Real<IsAny<AgentThreadApi["state"]>>,
  Real<IsAny<ApprovalDecisionInput["decision"]>>,
  Real<IsAny<QuestionAnswerInput["values"]>>,
  Real<IsAny<ComposerDraft["attachments"]>>,
  Real<IsAny<SendOutcome["delivery"]>>,
];

const transport = createHttpTransport({ baseUrl: "https://chat.example.com/fancy-chat", threadId: "t_1", headers: () => ({ Authorization: "Bearer example" }) });

export function useChat(store?: ThreadStore): string {
  const chat = useAgentThread({ transport, ...(store ? { store } : {}) });
  // @ts-expect-error a decision needs the approval's id
  void (() => chat.decide({ optionId: "yes", decision: "approve" }));
  void (() => chat.decide({ approvalId: "ap_1", optionId: "yes", decision: "approve" }));
  return `${chat.connection} ${chat.rows.length}`;
}

export const store = createThreadStore({ transport });
export const draft: ComposerDraft = suggestionDraft({ id: "s", text: "Go on" });
export const registry = createTriggerRegistry().register({ char: "@", kind: "person", search: async (query) => [{ id: query, label: query }] });
