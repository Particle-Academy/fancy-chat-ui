import { ChatEvent, Part, AnswerDraft, ThreadState, Row, Gap, Decision, MessageEntry } from '@particle-academy/fancy-chat-js';
import { C as ChatLabels } from './labels-DyIPcgDU.cjs';
export { D as DEFAULT_LABELS, m as mergeLabels } from './labels-DyIPcgDU.cjs';

type TransportMode = "sse" | "poll" | "interval";
/** `idle` and `paused` are interval mode's: nothing runs, or the tab is hidden. */
type ConnectionState = "connecting" | "live" | "polling" | "retrying" | "idle" | "paused" | "closed";
interface SubscribeHandlers {
    /** The last seq the client has applied; every (re)connect resumes after it. */
    after: () => number;
    onEvents: (events: ChatEvent[]) => void;
    onMode?: (mode: TransportMode) => void;
    onConnection?: (state: ConnectionState) => void;
    onError?: (error: unknown) => void;
    /** A request succeeded (a poll answered, the stream opened or delivered): any earlier error is over. */
    onHealthy?: () => void;
    /**
     * Whether the thread has a turn in flight (pending, running or cancelling).
     * Interval mode polls only while this is true, or shortly after an action.
     * The thread store supplies it; without it, interval mode treats the thread
     * as always active.
     */
    active?: () => boolean;
    /**
     * When the newest turn settled `completed` and its `suggestions.updated` has not
     * arrived yet: the time (ms since epoch) the settle was seen. Otherwise null.
     * Quick replies are generated after the settle (fancy-chat-php queues a job), so
     * interval mode keeps polling for `interval.suggestionsMs` after this time.
     * The thread store supplies it.
     */
    suggestionsDue?: () => number | null;
}
interface SendInput {
    parts: Part[];
    /** Edit-and-resend: the message this one replaces. The host decides fork or truncate. */
    supersedes?: string;
    /** A client id the server echoes, so the composer can match the outcome. */
    clientMessageId?: string;
}
interface SendResult {
    messageId: string;
    seq: number;
    delivery: string;
    /**
     * Set when the server took the text as a typed approval (opt-in per app): it
     * was recorded as the decision and never delivered to the agent.
     */
    typedDecision?: {
        approvalId: string;
        optionId: string;
        decision: string;
        state: string;
    };
}
/** What the server's backend can do (fancy-chat-php `AgentBackend::capabilities()`). */
interface BackendCapabilities {
    /** The backend can stop a running turn. When false, offer no Stop. */
    cancel: boolean;
    steering: boolean;
    approvals: boolean;
}
type CancelOutcome = "ok" | "not-running" | "no-turn" | "unsupported" | "refused" | "uncertain";
/**
 * How a chat surface talks to its server. The HTTP transport below speaks the
 * fancy-chat-php / fancy-chat-js routes; a host with another backend supplies
 * its own. Decisions carry NO actor: the server takes the actor from its own
 * authenticated resolver, never from the request body.
 */
interface ChatTransport {
    subscribe(handlers: SubscribeHandlers): () => void;
    /** One-shot replay after a seq: gap repair and nudges. */
    fetchAfter(after: number): Promise<{
        events: ChatEvent[];
        next: number;
    }>;
    send(input: SendInput): Promise<SendResult>;
    cancel(mode: "stop" | "interrupt"): Promise<{
        outcome: CancelOutcome;
    }>;
    unsend(messageId: string): Promise<{
        ok: boolean;
    }>;
    decide(approvalId: string, input: {
        optionId: string;
        note?: string;
        edited?: unknown;
    }): Promise<unknown>;
    answer(questionId: string, input: AnswerDraft): Promise<unknown>;
    /** Revert an undoable action inside its window. The server refuses a late or non-human revert. */
    revertUndo(actionId: string): Promise<unknown>;
    /**
     * OPTIONAL: re-send a failed, interrupted or cancelled turn's ORIGINAL message as a
     * new turn (fancy-chat-php `POST threads/{id}/turns/{turnId}/retry`; queued behind a
     * running turn like any message). The server finds the input, so it works after a reload.
     */
    retry?(turnId: string): Promise<SendResult>;
    /** OPTIONAL: what the backend can do. Without it, the hook reports `capabilities: null`. */
    capabilities?(): Promise<BackendCapabilities>;
}
interface HttpTransportOptions {
    /** Where the host mounted the routes, e.g. "/fancy-chat". No trailing slash. */
    baseUrl: string;
    threadId: string;
    fetch?: typeof fetch;
    EventSource?: typeof EventSource;
    /**
     * `auto` tries SSE and falls back to long-poll. Default `auto`.
     * `interval` is for a host that cannot hold a request open (one PHP worker, say):
     * short polls with `wait=0`, only while a turn runs; see `interval`.
     */
    mode?: "auto" | TransportMode;
    /** Interval mode's timing. Every number is milliseconds. */
    interval?: IntervalOptions;
    /** Consecutive SSE failures, before any event arrived, that switch to long-poll. Default 2. */
    sseFailuresBeforePoll?: number;
    /** Long-poll hold in milliseconds, sent as `wait` (fancy-chat-php reads milliseconds). Default 25000. */
    pollWaitMs?: number;
    /** Minimum gap after an EMPTY poll response, so an early answer cannot spin the loop. Default 250. */
    minPollGapMs?: number;
    /** Delay before a reconnect or a retried poll. Default 1000. */
    retryMs?: number;
    /** Extra request headers (a CSRF token, say), read per request. */
    headers?: () => Record<string, string>;
    /** Fetch credentials. Default `same-origin`. */
    credentials?: RequestCredentials;
    withCredentials?: boolean;
    /**
     * The surface profile this transport serves. Sent as `X-Fancy-Chat-Profile`
     * (and `profile=` on the event streams, which cannot carry headers); any
     * filtering by it is the host's policy on the server.
     */
    profileId?: string;
}
interface IntervalOptions {
    /** Between polls while a turn runs, after one that brought events. Default 1500. */
    activeMs?: number;
    /** Each empty poll while a turn runs multiplies the gap by this. Default 1.5 (1 disables). */
    emptyBackoff?: number;
    /** The empty-answer back-off stops growing here. Default 10000. */
    maxActiveMs?: number;
    /** After an error the gap doubles from activeMs, up to this. Default 30000. */
    maxBackoffMs?: number;
    /**
     * After an action (send, decide, answer, cancel, unsend, revert) it keeps polling
     * this long even before a turn shows up in the log. Default 4000.
     */
    graceMs?: number;
    /**
     * After the newest turn settles `completed`, keep polling this long for its quick
     * replies (`suggestions.updated`, generated by a separate job after the settle),
     * then stop. Polling ends as soon as they arrive. Default 15000, fancy-chat-php's
     * `suggestions.timeout_seconds`; 0 turns it off.
     */
    suggestionsMs?: number;
    /** Poll this often while nothing runs. Default null: do not poll while idle. */
    idleMs?: number | null;
    /** Stop polling while the document is hidden; catch up the moment it is shown. Default true. */
    pauseWhenHidden?: boolean;
}
declare function createHttpTransport(options: HttpTransportOptions): ChatTransport;

interface ThreadSnapshot {
    state: ThreadState;
    rows: Row[];
    lastSeq: number;
    /** Bumped on every change; cheap equality for memoised consumers. */
    version: number;
    connection: ConnectionState;
    mode: TransportMode | null;
    /** A gap being repaired, if any. */
    missing: Gap | null;
    /** Events this client refused (illegal per the contract, or a cancelled turn's tail). Diagnostics. */
    dropped: number;
    error: unknown;
}
interface ThreadStoreOptions {
    transport: ChatTransport;
    /** Resume from a snapshot the host already has (SSR, cache). */
    initial?: ThreadState;
    /**
     * An OPTIONAL "something new" hint (Laravel Echo / Reverb): call `cb(seq)` when
     * the server says the thread reached `seq`. It only triggers a fetch; a missed
     * nudge costs nothing because SSE or long-poll carries every event anyway.
     */
    nudge?: (cb: (seq: number) => void) => () => void;
}
interface ThreadStore {
    /** Start, or join a running store. Every start needs its stop; the last stop disconnects. */
    start(): void;
    stop(): void;
    getSnapshot(): ThreadSnapshot;
    subscribe(listener: () => void): () => void;
    /** Apply events from any source (an optimistic echo, a test). Deduped by seq. */
    ingest(events: ChatEvent[]): void;
}
declare function createThreadStore(options: ThreadStoreOptions): ThreadStore;

interface ApprovalDecisionInput {
    approvalId: string;
    optionId: string;
    decision: Decision;
    note?: string;
    /** For an `edit` option: the human's edited proposal, passed to the server as is. */
    edited?: unknown;
}
interface QuestionAnswerInput extends AnswerDraft {
    questionId: string;
}

interface SendOutcome {
    /** A fancy-chat-js delivery state: sent, queued, steered, delivered, failed, dropped, unsent. */
    delivery: string;
    reason?: string;
    /**
     * The sent message's id (the send response's `messageId`), so the outcome can
     * follow that message's delivery in the projection: see `sendOutcomeOf`.
     */
    messageId?: string;
}
/**
 * The send outcome as it stands NOW: the message's current delivery in the
 * projection, or the send response while the projection has not caught up.
 * Null once the message is delivered (it is in the thread; a line saying so is
 * noise) and for a plain `sent`. A failure has no message and stays until the
 * next send replaces it.
 *
 * `useAgentThread().outcome` is this, kept for you. Call it yourself only if
 * you hold the outcome in your own state: pass the send response's
 * `messageId`, or there is nothing to follow and the response is all it shows.
 */
declare function sendOutcomeOf(state: ThreadState, sent: SendOutcome | null | undefined): SendOutcome | null;

/**
 * The composer's data, described without react-fancy, so that nothing `./core`
 * reaches imports an HTML package, not even for a type. Each type is the twin of
 * a react-fancy one and must stay identical to it: the root entry hands these to
 * react-fancy's PromptInput. `tests/core/composer-types.ts` stops the type check
 * when one of them drifts. An alias stays an alias and an interface an interface:
 * only an alias is assignable to `Record<string, unknown>`.
 */
/** Twin of react-fancy `PromptDraftFile`. */
interface ComposerDraftFile {
    /** Stable for the life of the draft. */
    id: string;
    name: string;
    /** MIME type, or `""` when it is not known. */
    type: string;
    bytes: number;
    /** The host's handle for the stored bytes. */
    ref?: string;
}
/** Twin of react-fancy `PromptDraftPill`: a paste held as a pill in the text. */
type ComposerDraftPill = {
    kind: "text";
    id: string;
    text: string;
    label?: string;
} | {
    kind: "image";
    id: string;
    label: string;
    file: ComposerDraftFile;
};
/** Twin of react-fancy `PromptDraft`: everything a composer holds, as JSON. */
interface ComposerDraft {
    v: 1;
    text: string;
    pills: ComposerDraftPill[];
    attachments: ComposerDraftFile[];
}
/** Twin of react-fancy `PromptTriggerItem`: one row in an app-defined picker. */
type ComposerTriggerItem = {
    id: string;
    label: string;
    description?: string;
};
/** Twin of react-fancy `PromptTrigger`: a character, its source, and the text a chosen item becomes. */
type ComposerTrigger = {
    /** ONE character that opens the picker. */
    char: string;
    /** The picker's accessible name and header. Defaults to the character. */
    label?: string;
    search: (query: string) => ComposerTriggerItem[] | Promise<ComposerTriggerItem[]>;
    serialize?: (item: ComposerTriggerItem) => string;
    /** Open only at the start of the input or after white space. Default true. */
    wordStart?: boolean;
};

/**
 * One quick reply (fancy-chat-js `Suggestion`): a stable id and one line of plain
 * text. Model output, so it is rendered as text, never as markdown or HTML.
 */
interface QuickReply {
    id: string;
    text: string;
}
/**
 * Whether quick replies must stay out of sight: while any turn is unsettled, while
 * a human decision waits (an approval pending or being decided, a question open),
 * once the newest message is the human's own, or when the host says so (`hidden`,
 * for its own decision states such as an approval-queue modal).
 */
declare function quickRepliesHidden(state: ThreadState, options?: {
    hidden?: boolean;
}): boolean;
/**
 * The projected quick replies (fancy-chat-js `state.suggestions`) when they belong
 * to the newest turn; otherwise none. Reads defensively: a projection from a
 * fancy-chat-js without the field, or a malformed entry, yields none, and an item
 * that is not `{ id: string, text: string }` is skipped.
 */
declare function suggestionsOf(state: ThreadState): QuickReply[];
/** A composer draft holding the suggestion's text, for "fill the composer". */
declare function suggestionDraft(suggestion: QuickReply): ComposerDraft;
/** The suggestion as an ordinary human message: one plain-text part, nothing else. */
declare function suggestionMessage(suggestion: QuickReply): SendInput;

interface UseAgentThreadOptions {
    transport: ChatTransport;
    initial?: ThreadState;
    /** Optional Echo/Reverb "something new" hint; see ThreadStoreOptions.nudge. */
    nudge?: (cb: (seq: number) => void) => () => void;
    /** HITL kinds this surface may act on. Default both. */
    actionableKinds?: ("approval" | "question")[];
    /** A store shared by several surfaces (surface profiles): one engine, one subscription. */
    store?: ThreadStore;
}
interface AgentThreadApi extends ThreadSnapshot {
    store: ThreadStore;
    /** The one HITL item the human can act on now, or null. */
    actionableId: string | null;
    /** The newest turn that has not settled, if any. */
    activeTurn: ThreadState["turns"][number] | null;
    send: ChatTransport["send"];
    cancel: ChatTransport["cancel"];
    unsend: ChatTransport["unsend"];
    revertUndo: ChatTransport["revertUndo"];
    /** The human's decision. Only the option and note travel; the server resolves the actor and the decision. */
    decide: (input: ApprovalDecisionInput) => Promise<unknown>;
    answer: (input: QuestionAnswerInput) => Promise<unknown>;
    /**
     * What the backend can do, read once per transport (`transport.capabilities`).
     * Null until it loads, when the transport has no such method, or when the read
     * fails. Pass `canStop={capabilities?.cancel !== false}` to AgentComposer.
     */
    capabilities: BackendCapabilities | null;
    /**
     * Retry a failed turn with its original input (`transport.retry`). Rejects when the
     * transport cannot retry. Pass the hook to AgentThread as `chat` and its Retry uses this.
     */
    retry: (turnId: string) => Promise<SendResult>;
    /**
     * The newest settled turn's quick replies (fancy-chat-js `state.suggestions`), or
     * none. Pass to AgentThread `suggestions`.
     */
    suggestions: QuickReply[];
    /** Sends a quick reply as an ordinary human message (one plain-text part). Never a decision or an answer. */
    sendSuggestion: (suggestion: QuickReply) => Promise<SendResult>;
    /**
     * The newest `send`, `sendSuggestion` or `retry`'s outcome, for AgentComposer
     * `outcome`. It follows the message's delivery in the projection (queued, then
     * delivered), so it is never stuck on the send response: null once the message
     * is delivered, and for a plain `sent`. A rejected send is `failed` with the
     * error's message until the next send. Null before any send and on a new transport.
     */
    outcome: SendOutcome | null;
}
/**
 * One engine for a chat surface: seq dedupe, gap repair, the shared reducer and
 * the projection, over a transport. Several surfaces (surface profiles) can
 * share one store by passing the same transport and options.
 */
declare function useAgentThread(options: UseAgentThreadOptions): AgentThreadApi;

/**
 * The one actionable HITL item in a projected thread (fancy-chat-js
 * `pickActionable`), ordered by first appearance, which is seq order.
 */
declare function actionableIn(state: ThreadState, kinds?: readonly string[]): string | null;

/** The human's messages waiting behind a running turn, oldest first. */
declare function queuedMessages(state: ThreadState): MessageEntry[];

/** What a chosen item becomes in the message text: `[kind:target|label]`. */
interface PillRef {
    kind: string;
    target: string;
    label: string;
}
interface TriggerDefinition<T = ComposerTriggerItem> {
    /** One character, e.g. `@ # / $ &` or a backtick. */
    char: string;
    label?: string;
    /** The pill kind a chosen item serialises to, e.g. `deal`. */
    kind: string;
    /** The app's source. Async is fine; a stale answer is dropped by PromptInput. */
    search: (query: string) => T[] | Promise<T[]>;
    /** Map one of the source's items to a picker row. Default: the item is already a row. */
    toItem?: (item: T) => ComposerTriggerItem;
    /** The pill target for an item. Default: the row id. */
    toTarget?: (item: ComposerTriggerItem) => string;
    wordStart?: boolean;
}
/** `[kind:target|label]`, the pill grammar the markup policy resolves. */
declare function serializePill(ref: PillRef): string;
interface TriggerRegistry {
    register<T>(definition: TriggerDefinition<T>): TriggerRegistry;
    /** The PromptInput `triggers` for these definitions. */
    triggers(): ComposerTrigger[];
    chars(): string[];
}
/**
 * The app's trigger registry (MOIC: `@` prospect, `#` file, `/` prompt, `$`
 * deal, `&` op, a backtick for a skill). Each character gets a source and
 * serialises to the shared pill grammar; PromptInput's `triggers` does the
 * picking. One definition per character.
 */
declare function createTriggerRegistry(definitions?: TriggerDefinition<never>[]): TriggerRegistry;

type SurfaceLayout = "docked" | "overlay" | "page";
/**
 * One surface over the shared engine. MOIC's Compass and Admin chats become two
 * profiles over ONE store, transport and projection, instead of two stacks.
 * The profile id goes to the server, where any filtering is host policy; on the
 * client it only narrows what this surface shows and lets the human act on.
 */
interface SurfaceProfile {
    id: string;
    /** Part kinds this surface renders in full; anything else renders as its text. Default: every kind. */
    parts?: readonly string[];
    /** HITL kinds this surface lets the human act on. Default both. */
    hitl?: {
        actionable: readonly ("approval" | "question")[];
    };
    /** The composer's triggers on this surface. */
    triggers?: readonly TriggerDefinition<never>[];
    /** Which status fields the status line shows. */
    statusFields?: readonly string[];
    layout?: SurfaceLayout;
    labels?: Partial<ChatLabels>;
}
/** Validates a profile once, at definition, so a typo fails loudly instead of hiding a part. */
declare function defineSurfaceProfile(profile: SurfaceProfile): Readonly<SurfaceProfile>;
/** Whether a part kind renders in full on this surface. */
declare function profileAllowsPart(profile: SurfaceProfile | undefined, kind: string): boolean;

export { type AgentThreadApi, type ApprovalDecisionInput, type BackendCapabilities, type CancelOutcome, ChatLabels, type ChatTransport, type ComposerDraft, type ComposerDraftFile, type ComposerDraftPill, type ComposerTrigger, type ComposerTriggerItem, type ConnectionState, type HttpTransportOptions, type IntervalOptions, type PillRef, type QuestionAnswerInput, type QuickReply, type SendInput, type SendOutcome, type SendResult, type SubscribeHandlers, type SurfaceLayout, type SurfaceProfile, type ThreadSnapshot, type ThreadStore, type ThreadStoreOptions, type TransportMode, type TriggerDefinition, type TriggerRegistry, type UseAgentThreadOptions, actionableIn, createHttpTransport, createThreadStore, createTriggerRegistry, defineSurfaceProfile, profileAllowsPart, queuedMessages, quickRepliesHidden, sendOutcomeOf, serializePill, suggestionDraft, suggestionMessage, suggestionsOf, useAgentThread };
