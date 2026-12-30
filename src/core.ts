/**
 * The chat logic with no HTML component, for a React Native app or any other
 * renderer. Nothing here, or in a file it imports, may import react-dom,
 * react-fancy or another HTML package, not even for a type
 * (tests/core/graph.test.ts). The root entry re-exports the same code.
 */
export {
  createHttpTransport,
  type BackendCapabilities,
  type CancelOutcome,
  type ChatTransport,
  type ConnectionState,
  type HttpTransportOptions,
  type IntervalOptions,
  type SendInput,
  type SendResult,
  type SubscribeHandlers,
  type TransportMode,
} from "./transport";
export { createThreadStore, type ThreadSnapshot, type ThreadStore, type ThreadStoreOptions } from "./store";
export { useAgentThread, type AgentThreadApi, type UseAgentThreadOptions } from "./useAgentThread";
export type { ApprovalDecisionInput, QuestionAnswerInput } from "./hitl";
export { sendOutcomeOf, type SendOutcome } from "./sendOutcome";
export { actionableIn } from "./actionable";
export { quickRepliesHidden, suggestionDraft, suggestionMessage, suggestionsOf, type QuickReply } from "./suggestions";
export { queuedMessages } from "./queue";
export { DEFAULT_LABELS, mergeLabels, type ChatLabels } from "./labels";
export { createTriggerRegistry, serializePill, type PillRef, type TriggerDefinition, type TriggerRegistry } from "./triggers";
export { defineSurfaceProfile, profileAllowsPart, type SurfaceLayout, type SurfaceProfile } from "./profile";
export type { ComposerDraft, ComposerDraftFile, ComposerDraftPill, ComposerTrigger, ComposerTriggerItem } from "./composerTypes";
