import type { AnswerDraft, Decision } from "@particle-academy/fancy-chat-js";

export interface ApprovalDecisionInput {
  approvalId: string;
  optionId: string;
  decision: Decision;
  note?: string;
  /** For an `edit` option: the human's edited proposal, passed to the server as is. */
  edited?: unknown;
}

export interface QuestionAnswerInput extends AnswerDraft {
  questionId: string;
}
