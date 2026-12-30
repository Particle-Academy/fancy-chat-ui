import { ApprovalDecisionInput, QuestionAnswerInput, QuickReply, SurfaceProfile, SendOutcome, TriggerRegistry } from './core.cjs';
export { AgentThreadApi, BackendCapabilities, CancelOutcome, ChatTransport, ConnectionState, HttpTransportOptions, IntervalOptions, PillRef, SendInput, SendResult, SubscribeHandlers, SurfaceLayout, ThreadSnapshot, ThreadStore, ThreadStoreOptions, TransportMode, TriggerDefinition, UseAgentThreadOptions, actionableIn, createHttpTransport, createThreadStore, createTriggerRegistry, defineSurfaceProfile, profileAllowsPart, queuedMessages, quickRepliesHidden, sendOutcomeOf, serializePill, suggestionDraft, suggestionMessage, suggestionsOf, useAgentThread } from './core.cjs';
import { C as ChatLabels } from './labels-DyIPcgDU.cjs';
export { D as DEFAULT_LABELS, m as mergeLabels } from './labels-DyIPcgDU.cjs';
import { a as PartViewProps } from './PartView-C_UV3ppc.cjs';
export { b as PartRenderContext, P as PartRenderer, c as PartView, R as RefResolver } from './PartView-C_UV3ppc.cjs';
import { ReactNode } from 'react';
import { ApprovalRecord, QuestionRecord, AnswerDraft, ThinkingEntry, ToolEntry, TurnEntry, PlanEntry, Row, ThreadState, MessageEntry, TypedApprovalConfig, UndoEntry } from '@particle-academy/fancy-chat-js';
import { PromptDraft, PromptAttachment, PromptCmd, PromptMention, PromptTrigger } from '@particle-academy/react-fancy';

interface ApprovalCardProps {
    record: ApprovalRecord;
    /**
     * Whether this is THE actionable item in the host's coordination scope
     * (fancy-chat-js `pickActionable`). Other cards show their state and wait.
     */
    actionable: boolean;
    /**
     * The human's decision. Return a Promise to hold the in-flight lock until it
     * settles. The server takes the actor from its own resolver: nothing here
     * names who decided.
     */
    onDecide: (input: ApprovalDecisionInput) => void | Promise<unknown>;
    /** Show a note field. Default true. */
    allowNote?: boolean;
    /** Typed approval is opt-in per app; when the host enables it, it passes the hint to show. */
    typedHint?: ReactNode;
    labels?: Partial<ChatLabels>;
    partViewProps?: Omit<PartViewProps, "part">;
}
/**
 * An approval, rendered from its server record. Button tone and the decision
 * come from each option's KIND, never its label. Options of an unknown kind are
 * not offered. While a decision posts, every option is locked.
 */
declare function ApprovalCard(props: ApprovalCardProps): ReactNode;

interface QuestionFormProps {
    question: QuestionRecord;
    /** Controlled: the host keeps a draft per question (and across threads). */
    draft: AnswerDraft;
    onDraftChange: (draft: AnswerDraft) => void;
    /** The human's answer. Return a Promise to hold the in-flight lock. No actor is sent. */
    onSubmit: (input: QuestionAnswerInput) => void | Promise<unknown>;
    /** Whether this is THE actionable item in the host's scope. */
    actionable: boolean;
    onLater?: (questionId: string) => void;
    onDismiss?: (questionId: string) => void;
    labels?: Partial<ChatLabels>;
}
/**
 * A question from its server record. Answer is enabled once every required
 * field has an option or (when the question allows) a note: the same rule as
 * fancy-chat-js `canSubmitAnswer`, which the server applies again.
 */
declare function QuestionForm(props: QuestionFormProps): ReactNode;

interface ThinkingBlockProps {
    entry: ThinkingEntry;
    expanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    labels?: Partial<ChatLabels>;
    contentOptions?: PartViewProps["contentOptions"];
}
/** One merged, collapsible thinking block per run, with a live state. */
declare function ThinkingBlock({ entry, expanded, onExpandedChange, labels: l, contentOptions }: ThinkingBlockProps): ReactNode;
interface ToolRowProps {
    entry: ToolEntry;
    expanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    /** Offered on a FAILURE only. A refusal is an expected answer, not an error to retry. */
    onRetry?: (toolCallId: string) => void;
    /** The host's lazy "show all" for the full output (`outputRef`). */
    renderOutput?: (entry: ToolEntry) => ReactNode;
    /**
     * Load the full output behind `outputRef`, lazily: called once, and only when the
     * row is expanded. A string is plain text; `{ text, language }` names code. The
     * result renders as text or code, never as HTML.
     */
    resolveOutput?: ToolOutputResolver;
    /** Characters of output shown, at most. Default 4000. The server bounds what it sends too. */
    maxOutputChars?: number;
    labels?: Partial<ChatLabels>;
}
type ToolOutputResolver = (ref: string, entry: ToolEntry) => string | {
    text: string;
    language?: string | null;
} | Promise<string | {
    text: string;
    language?: string | null;
}>;
/**
 * A tool call: name, arguments on demand, progress while running, and a
 * result styled by outcome. Failure is red; refusal is neutral, because a tool
 * that declined did its job.
 */
declare function ToolRow({ entry, expanded, onExpandedChange, onRetry, renderOutput, resolveOutput, maxOutputChars, labels: l }: ToolRowProps): ReactNode;
interface PlanRowProps {
    entry: PlanEntry;
    /** A held step's link to the approval it waits on (scroll the thread there). */
    onShowApproval?: (approvalId: string) => void;
    labels?: Partial<ChatLabels>;
}
/** "Plan n/m · doing" with each step's status. */
declare function PlanRow({ entry, onShowApproval, labels: l }: PlanRowProps): ReactNode;
type ActivityEntry = ThinkingEntry | ToolEntry;
interface ActivityTimelineProps {
    /** A stable id, usually the run id. */
    id: string;
    /** One run's consecutive thinking and tool entries, in order. */
    entries: readonly ActivityEntry[];
    /** While anything is still running the timeline is expanded; once it settles, it collapses to its summary. */
    running: boolean;
    /** Controlled when passed. */
    expanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    /** Passed to every ToolRow: `resolveOutput`, `maxOutputChars`, `onRetry`. */
    toolRowProps?: Pick<ToolRowProps, "resolveOutput" | "maxOutputChars" | "onRetry" | "renderOutput">;
    contentOptions?: PartViewProps["contentOptions"];
    labels?: Partial<ChatLabels>;
}
/**
 * A run's activity on react-fancy's Timeline: expanded while running, then
 * collapsed to a summary such as "3 tool calls · 4.2 s · 1 failed".
 */
declare function ActivityTimeline({ id, entries, running, expanded, onExpandedChange, toolRowProps, labels: l, contentOptions }: ActivityTimelineProps): ReactNode;
interface ModelErrorProps {
    turn: TurnEntry;
    /** Retry the failed turn. Without it, the error shows with no Retry. */
    onRetry?: (turnId: string) => void;
    labels?: Partial<ChatLabels>;
}
/**
 * A turn the model could not finish: its reason and Retry. A refusal is an
 * answer, not an error: it shows neutral, with no Retry. Anything else renders nothing.
 */
declare function ModelError({ turn, onRetry, labels: l }: ModelErrorProps): ReactNode;

interface QuickRepliesProps {
    /** Controlled: the chips to show, in order. Usually `chat.suggestions`. */
    suggestions: readonly QuickReply[];
    /**
     * A pick. Fill the composer (`suggestionDraft`) or send it as an ordinary
     * message (`chat.sendSuggestion`); a pick never decides, answers or calls a tool.
     */
    onSuggest: (suggestion: QuickReply) => void;
    labels?: Partial<ChatLabels>;
    className?: string;
}
/**
 * The chips: a labelled group of real buttons, so Tab reaches them and Enter or
 * Space picks one; the arrow keys move between them. Stable handles:
 * `data-fancy-chat-suggestions` on the group, `data-fancy-chat-suggestion="<id>"`
 * on each chip.
 */
declare function QuickReplies(props: QuickRepliesProps): ReactNode;

/** What a custom approval renderer gets besides the record. */
interface ApprovalRenderContext {
    /** Whether this is THE actionable item: the same rule the default card gets. */
    actionable: boolean;
    /** The host's `onDecide`. A no-op, with `actionable` false, when the host passed none. */
    onDecide: ApprovalCardProps["onDecide"];
    /** The thread's labels, with the host's overrides merged in. */
    labels: ChatLabels;
}
type ApprovalRenderer = (record: ApprovalRecord, ctx: ApprovalRenderContext) => ReactNode | undefined;
interface AgentThreadProps {
    /** The projected rows (fancy-chat-js `rowsOf`), oldest first. */
    rows: readonly Row[];
    /** The projected state the rows came from; HITL rows read their records from it. */
    state: ThreadState;
    /** Controlled follow-the-latest. A reader scrolling up asks to turn it off. */
    follow: boolean;
    onFollowChange: (follow: boolean) => void;
    /** Deep link: scroll to this row id (follow is turned off). */
    scrollToId?: string | null;
    onScrollToIdResolved?: (id: string, landed: boolean) => void;
    onLoadEarlier?: () => void;
    hasEarlier?: boolean;
    height?: number | string;
    estimateRowHeight?: number;
    /** Roles aligned as the viewer's own. Default ["user"]. */
    ownRoles?: string[];
    /** A message's time, for the header. Rows carry none; the host knows when they arrived. */
    timeOf?: (message: MessageEntry) => string | number | undefined;
    /** The human decides an approval. Without it, approval cards are read-only. */
    onDecide?: (input: ApprovalDecisionInput) => void | Promise<unknown>;
    /** Controlled answer drafts, keyed by question id. */
    questionDrafts?: Record<string, AnswerDraft>;
    onQuestionDraftChange?: (questionId: string, draft: AnswerDraft) => void;
    onAnswer?: (input: QuestionAnswerInput) => void | Promise<unknown>;
    /** HITL kinds this surface may act on (a surface profile's `hitl.actionable`). Default both. */
    actionableKinds?: ("approval" | "question")[];
    /** Controlled open state for thinking blocks and tool rows, keyed by row id. */
    expanded?: Record<string, boolean>;
    onExpandedChange?: (rowId: string, expanded: boolean) => void;
    onRetryTool?: (toolCallId: string) => void;
    partViewProps?: Omit<PartViewProps, "part" | "streaming" | "renderHitl">;
    /** Replace how a row renders. Return undefined to fall back to the default. */
    renderRow?: (row: Row) => ReactNode | undefined;
    /**
     * Replace just the approval card, in approval rows and in message parts.
     * `undefined` keeps the default ApprovalCard; `null` renders nothing for that
     * approval (its data-* handle stays, hidden); anything else replaces the card.
     * Presentation only: decide through `ctx.onDecide`.
     */
    renderApproval?: ApprovalRenderer;
    labels?: Partial<ChatLabels>;
    className?: string;
    /** The surface profile: which part kinds render in full and which HITL kinds this surface acts on. */
    profile?: SurfaceProfile;
    /**
     * Edit and resend, branch policy (the default): superseded branches are hidden
     * unless this is on. Controlled when `onShowBranchesChange` is passed.
     */
    showBranches?: boolean;
    onShowBranchesChange?: (show: boolean) => void;
    /** Offer Edit on the viewer's own live messages. The host fills the composer and sends with `supersedes`. */
    onEdit?: (message: MessageEntry) => void;
    /** Revert an undoable action (the human only; the server refuses a late revert). */
    onRevertUndo?: (actionId: string) => void | Promise<unknown>;
    /** A held plan step's link to its approval. */
    onShowApproval?: (approvalId: string) => void;
    /** A fixed clock (ms) for undo countdowns. Without it they tick themselves. */
    now?: number;
    /** Load a tool result's full output behind `outputRef`, lazily, when its row is expanded. */
    resolveToolOutput?: ToolOutputResolver;
    /** The host's own view of a tool's output, shown in an expanded row (ToolRow `renderOutput`). */
    renderToolOutput?: (entry: ToolEntry) => ReactNode;
    /** Characters of tool output shown per row. Default 4000. */
    maxToolOutputChars?: number;
    /** `rows` (the default): one row per thinking block and tool call. `timeline`: a run's consecutive activity in one ActivityTimeline. */
    activity?: "rows" | "timeline";
    /** Retry the newest turn when it failed. The failure shows either way. Default: `chat.retry`. */
    onRetryTurn?: (turnId: string) => void;
    /**
     * The `useAgentThread` result (or anything with its `retry`): defaults Retry on a
     * failed turn to `chat.retry`, which re-sends that turn's original message.
     */
    chat?: {
        retry?: (turnId: string) => Promise<unknown>;
    };
    /**
     * Quick replies (controlled): chips under the agent's last reply. Pass
     * `chat.suggestions`. Shown only with `onSuggest`, and never while a turn is
     * running or a human decision is pending.
     */
    suggestions?: readonly QuickReply[];
    /** A pick: fill the composer (`suggestionDraft`) or send it (`chat.sendSuggestion`). Never a decision. */
    onSuggest?: (suggestion: QuickReply) => void;
    /** Hide the chips for the host's own decision states (an approval-queue modal, say). Controlled. */
    suggestionsHidden?: boolean;
}
/**
 * The thread, on ONE windowing and follow model: react-fancy's VirtualList,
 * which is virtualised, a `role="log"`, follows the tail under control, breaks
 * follow on a reader's scroll, and keeps the reader's place when earlier rows
 * are prepended. Messages render through react-fancy's ChatMessage with their
 * typed parts in its `body` slot.
 */
declare function AgentThread(props: AgentThreadProps): ReactNode;

declare const EMPTY_PROMPT_DRAFT: PromptDraft;

interface AgentComposerSendInput {
    threadId: string;
    text: string;
    attachments: PromptAttachment[];
}
interface AgentComposerProps {
    /** The thread the composer is serving. Swapping it swaps the draft, the pickers and any in-flight send. */
    threadId: string;
    /** Controlled, persistent drafts: one PromptDraft per thread. The host stores them. */
    drafts: Record<string, PromptDraft>;
    onDraftsChange: (drafts: Record<string, PromptDraft>) => void;
    /**
     * Send. Resolve `{ ok: false, error }` (or reject) to keep the draft; the
     * reason shows in the outcome line. A message sent mid-turn queues or steers;
     * the server decides, and reports it through the delivery state.
     */
    onSend: (input: AgentComposerSendInput) => void | Promise<void | {
        ok: false;
        error?: string;
    }>;
    /** The agent is mid-turn: Stop replaces Send (the send key still queues). */
    running?: boolean;
    onStop?: () => void;
    /**
     * Whether this backend can stop a turn. Default true. Pass
     * `chat.capabilities?.cancel !== false`: when false the composer still shows the
     * turn is running, but offers no Stop.
     */
    canStop?: boolean;
    /**
     * The last send's outcome, shown under the input. Pass `chat.outcome`
     * (useAgentThread), which follows the message's delivery in the thread: a
     * queued message stops saying "Queued" once it is delivered. A value you keep
     * yourself is shown as it is; re-derive it with `sendOutcomeOf(chat.state, it)`.
     */
    outcome?: SendOutcome | null;
    commands?: PromptCmd[];
    mentions?: PromptMention[];
    /** Token budget for the meter. The meter is hidden unless `meter` says otherwise. */
    budgetTokens?: number;
    usedTokens?: number;
    meter?: "always" | "near-limit" | "hidden";
    /** Above the input: a queue bar, attachments preview, a mode switch. */
    aboveInput?: ReactNode;
    /**
     * Whether files can be attached. Default `true`: what is attached reaches
     * `onSend` as `attachments` (each with its File), for the host to upload to its
     * own storage and send as `image` / `file` parts. `false` removes every way to
     * attach (react-fancy PromptInput `attachments`), for a backend that takes no files.
     */
    attachments?: boolean;
    disabled?: boolean;
    placeholder?: string;
    labels?: Partial<ChatLabels>;
    className?: string;
    /** App pickers: a trigger registry, or PromptInput triggers directly. */
    triggers?: TriggerRegistry | PromptTrigger[];
    /**
     * Typed approval, opt-in per app. With the app's config and the actionable
     * approval, the composer says when the draft will be taken as a decision. The
     * server decides; this is the warning before send.
     */
    typedApproval?: {
        config: Partial<TypedApprovalConfig>;
        approval: Pick<ApprovalRecord, "state" | "options"> | null;
    };
}
/**
 * The composer, on react-fancy's PromptInput: one composer serves every
 * thread by swapping the controlled draft with `draftKey`, instead of keeping a
 * hidden composer mounted per thread.
 */
declare function AgentComposer(props: AgentComposerProps): ReactNode;

interface QueueBarProps {
    /** Usually `queuedMessages(state)`. */
    messages: readonly MessageEntry[];
    /** Take one message back out of the queue (delivery `unsent`). */
    onUnsend: (messageId: string) => void | Promise<unknown>;
    onSendAll?: () => void;
    onDiscardAll?: () => void;
    /** Deliver this one now, without interrupting. Offered once it has waited `sendNowAfterMs`. */
    onSendNow?: (messageId: string) => void;
    /** Stop the turn and deliver this one. */
    onInterruptAndSend?: (messageId: string) => void;
    /** When each message was queued (ms). The host knows; the projection carries no time. */
    queuedAt?: (message: MessageEntry) => number | undefined;
    /** The clock, in ms. Pass it so a re-render is what moves time on. */
    now?: number;
    /** How long a message waits before Send now is offered. Default 120000. */
    sendNowAfterMs?: number;
    labels?: Partial<ChatLabels>;
}
/** The queue behind a running turn: unsend one, send all, discard, send now, interrupt and send. */
declare function QueueBar(props: QueueBarProps): ReactNode;

interface UndoCountdownProps {
    entry: UndoEntry;
    /** The human reverts. Return a Promise to hold the button until it settles. */
    onRevert?: (actionId: string) => void | Promise<unknown>;
    /** A fixed clock (ms) for tests or a host-driven tick. Without it the countdown ticks itself. */
    now?: number;
    /** Tick interval when it keeps its own clock. Default 250. */
    tickMs?: number;
    /** The window's full length, for the bar. Without it the bar is hidden. */
    totalMs?: number;
    labels?: Partial<ChatLabels>;
}
/**
 * An undo window: what can be taken back, and for how long. The server commits
 * at the deadline and refuses a late revert, so the countdown is a display:
 * it never decides on its own that a revert still lands.
 */
declare function UndoCountdown({ entry, onRevert, now: fixedNow, tickMs, totalMs, labels: l }: UndoCountdownProps): ReactNode;

export { type ActivityEntry, ActivityTimeline, type ActivityTimelineProps, AgentComposer, type AgentComposerProps, type AgentComposerSendInput, AgentThread, type AgentThreadProps, ApprovalCard, type ApprovalCardProps, ApprovalDecisionInput, type ApprovalRenderContext, type ApprovalRenderer, ChatLabels, EMPTY_PROMPT_DRAFT, ModelError, type ModelErrorProps, PartViewProps, PlanRow, type PlanRowProps, QuestionAnswerInput, QuestionForm, type QuestionFormProps, QueueBar, type QueueBarProps, QuickReplies, type QuickRepliesProps, QuickReply, SendOutcome, SurfaceProfile, ThinkingBlock, type ThinkingBlockProps, type ToolOutputResolver, ToolRow, type ToolRowProps, TriggerRegistry, UndoCountdown, type UndoCountdownProps };
