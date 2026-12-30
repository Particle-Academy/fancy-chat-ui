/** Every visible string, for translation. English defaults. */
interface ChatLabels {
    thread: string;
    loadEarlier: string;
    jumpToLatest: (unseen: number) => string;
    thinking: string;
    thinkingLive: string;
    showThinking: string;
    hideThinking: string;
    tool: string;
    toolRunning: string;
    toolOk: string;
    toolFailure: string;
    toolRefusal: string;
    toolArgs: string;
    toolRetry: string;
    showMore: string;
    showLess: string;
    durationMs: (ms: number) => string;
    approval: string;
    approvalNote: string;
    approvalDeciding: string;
    approvalWaiting: string;
    approvalStates: Record<string, string>;
    question: string;
    questionNote: string;
    questionSubmit: string;
    questionLater: string;
    questionDismiss: string;
    questionAnswered: string;
    questionWaiting: string;
    unknownPart: string;
    file: string;
    plan: (n: number, m: number) => string;
    delivery: Record<string, string>;
    composerPlaceholder: string;
    stop: string;
    sendFailed: (reason: string) => string;
    superseded: string;
    retracted: string;
    queued: (n: number) => string;
    queueSendAll: string;
    queueDiscard: string;
    queueSendNow: string;
    queueInterrupt: string;
    queueUnsend: string;
    undoOpen: (seconds: number) => string;
    undoCommitted: string;
    undoReverted: string;
    undoRevert: string;
    typedApproval: (decision: string) => string;
    showEarlierVersion: string;
    hideEarlierVersion: string;
    edit: string;
    heldOnApproval: string;
    toolOutputTruncated: string;
    toolOutputLoading: string;
    toolOutputError: string;
    /** `exact` is false when any tool's duration was only bounded: the total is "at most". */
    activitySummary: (tools: number, seconds: string, failed: number, exact?: boolean) => string;
    /** A bounded, not measured, duration: "≤ 1.2 s". */
    durationAtMost: (formatted: string) => string;
    showActivity: string;
    hideActivity: string;
    turnFailed: (reason: string | null) => string;
    turnRefused: string;
    turnRetry: string;
    /** The quick-reply chips' group label. */
    quickReplies: string;
}
declare const DEFAULT_LABELS: ChatLabels;
declare function mergeLabels(labels?: Partial<ChatLabels>): ChatLabels;

export { type ChatLabels as C, DEFAULT_LABELS as D, mergeLabels as m };
