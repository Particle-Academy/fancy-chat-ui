'use strict';

var fancyChatJs = require('@particle-academy/fancy-chat-js');
var react = require('react');

// src/transport.ts
function parseEvents(data) {
  const parsed = JSON.parse(data);
  if (Array.isArray(parsed)) return parsed;
  return [parsed];
}
function trimTrailingSlashes(url) {
  let end = url.length;
  while (end > 0 && url.charCodeAt(end - 1) === 47) end -= 1;
  return url.slice(0, end);
}
function createHttpTransport(options) {
  const base = trimTrailingSlashes(options.baseUrl);
  const thread = `${base}/threads/${encodeURIComponent(options.threadId)}`;
  const profileQuery = options.profileId ? `&profile=${encodeURIComponent(options.profileId)}` : "";
  const doFetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  const ES = options.EventSource ?? globalThis.EventSource;
  const retryMs = options.retryMs ?? 1e3;
  const pollWaitMs = options.pollWaitMs ?? 25e3;
  const failuresBeforePoll = options.sseFailuresBeforePoll ?? 2;
  const minPollGapMs = options.minPollGapMs ?? 250;
  const request = async (method, url, body, signal) => {
    const res = await doFetch(url, {
      method,
      credentials: options.credentials ?? "same-origin",
      headers: { Accept: "application/json", ...body !== void 0 ? { "Content-Type": "application/json" } : {}, ...options.profileId ? { "X-Fancy-Chat-Profile": options.profileId } : {}, ...options.headers?.() ?? {} },
      ...body !== void 0 ? { body: JSON.stringify(body) } : {},
      ...signal ? { signal } : {}
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    if (!res.ok) {
      const reason = json.error ?? `HTTP ${res.status}`;
      throw Object.assign(new Error(reason), { status: res.status, body: json });
    }
    return json;
  };
  const wakers = /* @__PURE__ */ new Set();
  const woken = (p) => {
    for (const w of [...wakers]) w();
    return p;
  };
  const poll = (after, waitMs, signal) => request("GET", `${thread}/events/poll?after=${after}&wait=${Math.round(waitMs)}${profileQuery}`, void 0, signal);
  return {
    subscribe(h) {
      let stopped = false;
      let es = null;
      let timer = null;
      let failures = 0;
      let delivered = false;
      let mode = options.mode === "interval" ? "interval" : options.mode === "poll" || !ES ? "poll" : "sse";
      const abort = new AbortController();
      let failing = false;
      const failed = (path, error) => {
        h.onError?.(error);
        if (failing) return;
        failing = true;
        const status = error?.status;
        const reason = error instanceof Error ? error.message : String(error);
        const hint = status === 401 || status === 419 ? " The session may have ended or been regenerated (a login does both)." : "";
        console.warn(`[fancy-chat] ${path} failed${typeof status === "number" ? ` (HTTP ${status})` : ""}: ${reason}. Retrying.${hint}`);
      };
      const healthy = () => {
        failing = false;
        h.onHealthy?.();
      };
      const pollPath = `${thread}/events/poll`;
      const ssePath = `${thread}/events`;
      const later = (fn) => {
        timer = setTimeout(() => {
          timer = null;
          if (!stopped) fn();
        }, retryMs);
      };
      const runPoll = async () => {
        h.onConnection?.("polling");
        while (!stopped) {
          try {
            const r = await poll(h.after(), pollWaitMs, abort.signal);
            if (stopped) return;
            healthy();
            if (r.events?.length) h.onEvents(r.events);
            else await new Promise((res) => setTimeout(res, minPollGapMs));
          } catch (error) {
            if (stopped) return;
            failed(pollPath, error);
            h.onConnection?.("retrying");
            await new Promise((r) => setTimeout(r, retryMs));
            h.onConnection?.("polling");
          }
        }
      };
      const openSse = () => {
        if (!ES) return;
        h.onConnection?.("connecting");
        es = new ES(`${thread}/events?after=${h.after()}${profileQuery}`, { withCredentials: options.withCredentials ?? false });
        es.onopen = () => {
          healthy();
          h.onConnection?.("live");
        };
        es.onmessage = (e) => {
          delivered = true;
          failures = 0;
          healthy();
          try {
            h.onEvents(parseEvents(String(e.data)));
          } catch (error) {
            h.onError?.(error);
          }
        };
        es.onerror = () => {
          es?.close();
          es = null;
          if (stopped) return;
          failed(ssePath, new Error(`The event stream ${ssePath} failed`));
          failures += 1;
          if (options.mode !== "sse" && !delivered && failures >= failuresBeforePoll) {
            mode = "poll";
            h.onMode?.("poll");
            void runPoll();
            return;
          }
          h.onConnection?.("retrying");
          later(openSse);
        };
      };
      const iv = options.interval ?? {};
      const activeMs = iv.activeMs ?? 1500;
      const emptyBackoff = iv.emptyBackoff ?? 1.5;
      const maxActiveMs = iv.maxActiveMs ?? 1e4;
      const maxBackoffMs = iv.maxBackoffMs ?? 3e4;
      const graceMs = iv.graceMs ?? 4e3;
      const idleMs = iv.idleMs ?? null;
      const suggestionsMs = Math.max(0, iv.suggestionsMs ?? 15e3);
      const pauseWhenHidden = iv.pauseWhenHidden ?? true;
      const doc = globalThis.document;
      const isHidden = () => pauseWhenHidden && doc?.visibilityState === "hidden";
      let gap = activeMs;
      let errors = 0;
      let wokeAt = Number.NEGATIVE_INFINITY;
      let inFlight = false;
      let paused = false;
      let again = false;
      const schedule = (ms) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          timer = null;
          void tick();
        }, ms);
      };
      const tick = async () => {
        if (stopped) return;
        if (isHidden()) {
          paused = true;
          h.onConnection?.("paused");
          return;
        }
        if (inFlight) {
          again = true;
          return;
        }
        inFlight = true;
        h.onConnection?.("polling");
        let delay;
        try {
          const r = await poll(h.after(), 0, abort.signal);
          if (stopped) return;
          errors = 0;
          healthy();
          if (r.events?.length) {
            h.onEvents(r.events);
            gap = activeMs;
          } else {
            gap = Math.min(maxActiveMs, gap * emptyBackoff);
          }
          const running = h.active ? h.active() : true;
          const graceLeft = Date.now() + gap - wokeAt <= graceMs;
          const due = suggestionsMs > 0 ? h.suggestionsDue?.() ?? null : null;
          const waitLeft = due === null ? 0 : due + suggestionsMs - Date.now();
          delay = running || graceLeft ? gap : waitLeft > 0 ? Math.min(gap, waitLeft) : idleMs;
        } catch (error) {
          if (stopped) return;
          failed(pollPath, error);
          errors += 1;
          delay = Math.min(maxBackoffMs, activeMs * 2 ** errors);
          h.onConnection?.("retrying");
        } finally {
          inFlight = false;
        }
        if (stopped) return;
        if (again) {
          again = false;
          schedule(0);
        } else if (delay !== null) {
          if (errors === 0) h.onConnection?.(h.active && !h.active() && delay === idleMs ? "idle" : "polling");
          schedule(delay);
        } else {
          h.onConnection?.("idle");
        }
      };
      const wake = () => {
        if (stopped) return;
        wokeAt = Date.now();
        gap = activeMs;
        schedule(0);
      };
      const onVisibility = () => {
        if (stopped || isHidden() || !paused) return;
        paused = false;
        schedule(0);
      };
      h.onMode?.(mode);
      if (mode === "interval") {
        wakers.add(wake);
        doc?.addEventListener("visibilitychange", onVisibility);
        schedule(0);
      } else if (mode === "sse") openSse();
      else void runPoll();
      return () => {
        stopped = true;
        abort.abort();
        if (timer) clearTimeout(timer);
        wakers.delete(wake);
        doc?.removeEventListener("visibilitychange", onVisibility);
        es?.close();
        h.onConnection?.("closed");
      };
    },
    fetchAfter: (after) => poll(after, 0),
    // Each action wakes interval mode once it has landed: it may start or resume a turn.
    send: (input) => request("POST", `${thread}/messages`, input).then((r) => woken(Promise.resolve(r))),
    cancel: (mode) => request("POST", `${thread}/cancel`, { mode }).then((r) => woken(Promise.resolve(r))),
    unsend: (messageId) => request("DELETE", `${thread}/queue/${encodeURIComponent(messageId)}`).then((r) => woken(Promise.resolve(r))),
    decide: (approvalId, input) => request("POST", `${base}/approvals/${encodeURIComponent(approvalId)}/decision`, input).then((r) => woken(Promise.resolve(r))),
    answer: (questionId, input) => request("POST", `${base}/questions/${encodeURIComponent(questionId)}/answer`, input).then((r) => woken(Promise.resolve(r))),
    revertUndo: (actionId) => request("POST", `${base}/undo/${encodeURIComponent(actionId)}/revert`, {}).then((r) => woken(Promise.resolve(r))),
    retry: (turnId) => request("POST", `${thread}/turns/${encodeURIComponent(turnId)}/retry`, {}).then((r) => woken(Promise.resolve(r))),
    capabilities: () => request("GET", `${thread}/capabilities`).then((r) => r.capabilities)
  };
}
var ABANDONED = /* @__PURE__ */ new Set(["cancelled", "interrupted"]);
var TURN_EVENTS = /* @__PURE__ */ new Set(["turn.started", "turn.transition", "turn.settled"]);
function createThreadStore(options) {
  const state = options.initial ? JSON.parse(JSON.stringify(options.initial)) : fancyChatJs.emptyThreadState();
  let log = fancyChatJs.createSeqLog(state.lastSeq);
  let snapshot = {
    state,
    rows: fancyChatJs.rowsOf(state),
    lastSeq: state.lastSeq,
    version: 0,
    connection: "closed",
    mode: null,
    missing: null,
    dropped: 0,
    error: null
  };
  const listeners = /* @__PURE__ */ new Set();
  let stopSub = null;
  let stopNudge = null;
  let repairing = false;
  let running = false;
  let users = 0;
  let suggestionsDue = null;
  let answers = 0;
  const publish = (patch, changedRows) => {
    snapshot = {
      ...snapshot,
      ...patch,
      ...changedRows ? { rows: fancyChatJs.rowsOf(state), lastSeq: state.lastSeq } : {},
      version: snapshot.version + 1
    };
    for (const l of [...listeners]) l();
  };
  const abandoned = (event) => {
    if (TURN_EVENTS.has(event.type)) return false;
    const turnId = event.turnId ?? (typeof event.data?.turnId === "string" ? event.data.turnId : null);
    if (!turnId) return false;
    const turn = state.turns.find((t) => t.turnId === turnId);
    return !!turn && turn.state === "settled" && turn.outcome !== null && ABANDONED.has(turn.outcome);
  };
  const healthy = () => {
    if (snapshot.error !== null) publish({ error: null }, false);
  };
  let warnedRefusal = false;
  const refused = (event, why) => {
    if (warnedRefusal) return;
    warnedRefusal = true;
    console.warn(
      `[fancy-chat] refused an event it could not apply (seq ${event.seq}, ${String(event.type)}: ${why}). It is skipped and counted in snapshot.dropped; later refusals are not logged.`
    );
  };
  const repair = async (gap) => {
    if (repairing || !running) return;
    repairing = true;
    try {
      const r = await options.transport.fetchAfter(gap.after);
      repairing = false;
      healthy();
      if (running) ingest(r.events ?? []);
    } catch (error) {
      repairing = false;
      publish({ error }, false);
    }
  };
  const turnIdOf = (event) => typeof event.data?.turnId === "string" ? event.data.turnId : event.turnId ?? null;
  const trackSuggestions = (event, history) => {
    const turnId = turnIdOf(event);
    if (event.type === "suggestions.updated") {
      if (suggestionsDue && suggestionsDue.turnId === turnId) suggestionsDue = null;
      return;
    }
    if (event.type !== "turn.settled" || !turnId) return;
    const newest = state.turns.length > 0 ? state.turns[state.turns.length - 1] : void 0;
    if (!newest || newest.turnId !== turnId || newest.state !== "settled" || newest.outcome !== "completed") return;
    const at = Date.parse(event.at);
    suggestionsDue = { turnId, since: history ? Number.isFinite(at) ? Math.min(at, Date.now()) : Number.NEGATIVE_INFINITY : Date.now() };
  };
  const dueNow = () => {
    if (!suggestionsDue) return null;
    const newest = state.turns.length > 0 ? state.turns[state.turns.length - 1] : void 0;
    if (!newest || newest.turnId !== suggestionsDue.turnId || newest.state !== "settled") return null;
    const projected = state.suggestions;
    if (projected && projected.turnId === suggestionsDue.turnId) return null;
    return suggestionsDue.since;
  };
  function ingest(events, history = false) {
    const r = fancyChatJs.ingestEvents(log, events);
    log = r.log;
    let dropped = 0;
    for (const event of r.applied) {
      if (abandoned(event)) {
        state.lastSeq = event.seq;
        dropped += 1;
        continue;
      }
      const before = state.illegal;
      try {
        fancyChatJs.applyEvent(state, event);
      } catch (error) {
        state.illegal += 1;
        state.lastSeq = event.seq;
        refused(event, error instanceof Error ? error.message : String(error));
      }
      const illegal = state.illegal - before;
      if (illegal > 0) refused(event, "illegal under the contract");
      else trackSuggestions(event, history);
      dropped += illegal;
    }
    const changed = r.applied.length > 0;
    const missingChanged = (r.missing?.after ?? null) !== (snapshot.missing?.after ?? null) || (r.missing?.before ?? null) !== (snapshot.missing?.before ?? null);
    if (changed || missingChanged) publish({ missing: r.missing, dropped: snapshot.dropped + dropped }, changed);
    if (r.missing) void repair(r.missing);
  }
  return {
    start() {
      users += 1;
      if (running) return;
      running = true;
      answers = 0;
      stopSub = options.transport.subscribe({
        after: () => log.lastSeq,
        // The first answer after start is the thread's history: its settles are dated
        // by their own `at`, not by when this page happened to load them.
        onEvents: (events) => ingest(events, answers <= 1),
        onMode: (mode) => publish({ mode }, false),
        onConnection: (connection) => publish({ connection }, false),
        onError: (error) => publish({ error }, false),
        onHealthy: () => {
          answers += 1;
          healthy();
        },
        suggestionsDue: dueNow,
        // A turn in flight: what interval mode polls for. A parked turn waits on a
        // human, whose action wakes the transport, so it does not count.
        active: () => state.turns.some((t) => t.state === "pending" || t.state === "running" || t.state === "cancelling")
      });
      stopNudge = options.nudge?.((seq) => {
        if (seq > log.lastSeq && running) void repair({ after: log.lastSeq, before: seq });
      }) ?? null;
    },
    stop() {
      users = Math.max(0, users - 1);
      if (users > 0) return;
      running = false;
      stopSub?.();
      stopNudge?.();
      stopSub = null;
      stopNudge = null;
    },
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    ingest
  };
}

// src/labels.ts
var DEFAULT_LABELS = {
  thread: "Conversation",
  loadEarlier: "Load earlier",
  jumpToLatest: (n) => n > 0 ? `Jump to latest (${n} new)` : "Jump to latest",
  thinking: "Thinking",
  thinkingLive: "Thinking...",
  showThinking: "Show thinking",
  hideThinking: "Hide thinking",
  tool: "Tool",
  toolRunning: "Running",
  toolOk: "Done",
  toolFailure: "Failed",
  toolRefusal: "Declined",
  toolArgs: "Arguments",
  toolRetry: "Retry",
  showMore: "Show all",
  showLess: "Show less",
  durationMs: (ms) => ms >= 1e3 ? `${(ms / 1e3).toFixed(1)} s` : `${Math.round(ms)} ms`,
  approval: "Approval needed",
  approvalNote: "Note (optional)",
  approvalDeciding: "Sending your decision...",
  approvalWaiting: "Waiting for an earlier decision",
  approvalStates: {
    pending: "Waiting on you",
    deciding: "Deciding",
    approved: "Approved",
    rejected: "Rejected",
    edited: "Approved with changes",
    applied: "Applied",
    "apply-failed": "Apply failed",
    withdrawn: "Withdrawn",
    expired: "Expired"
  },
  question: "Question",
  questionNote: "Or add a note",
  questionSubmit: "Answer",
  questionLater: "Later",
  questionDismiss: "Dismiss",
  questionAnswered: "Answered",
  questionWaiting: "Waiting for an earlier question",
  unknownPart: "Unsupported content",
  file: "File",
  plan: (n, m) => `Plan ${n}/${m}`,
  delivery: {
    sending: "Sending",
    sent: "Sent",
    queued: "Queued",
    steered: "Sent mid-turn",
    delivered: "Delivered",
    decided: "Taken as your decision",
    failed: "Not sent",
    dropped: "Dropped",
    unsent: "Unsent"
  },
  composerPlaceholder: "Message the agent",
  stop: "Stop",
  sendFailed: (reason) => `Not sent: ${reason}. Your draft is kept.`,
  superseded: "Edited and resent",
  retracted: "Retracted",
  queued: (n) => n === 1 ? "1 queued" : `${n} queued`,
  queueSendAll: "Send all",
  queueDiscard: "Discard all",
  queueSendNow: "Send now",
  queueInterrupt: "Interrupt and send",
  queueUnsend: "Unsend",
  undoOpen: (s) => `Undo available for ${s} s`,
  undoCommitted: "Done",
  undoReverted: "Undone",
  undoRevert: "Undo",
  typedApproval: (d) => d === "reject" ? "Sending this will reject the pending approval." : "Sending this will approve the pending approval.",
  showEarlierVersion: "Show earlier version",
  hideEarlierVersion: "Hide earlier version",
  edit: "Edit",
  heldOnApproval: "Waiting on approval",
  toolOutputTruncated: "Output shortened",
  toolOutputLoading: "Loading the full output...",
  toolOutputError: "The full output could not be loaded.",
  activitySummary: (tools, seconds, failed, exact = true) => `${tools} tool ${tools === 1 ? "call" : "calls"} \xB7 ${exact ? "" : "\u2264 "}${seconds} s${failed > 0 ? ` \xB7 ${failed} failed` : ""}`,
  durationAtMost: (formatted) => `\u2264 ${formatted}`,
  showActivity: "Show steps",
  hideActivity: "Hide steps",
  turnFailed: (reason) => reason ? `The agent stopped: ${reason}` : "The agent stopped with an error.",
  turnRefused: "The agent declined this request.",
  turnRetry: "Retry",
  quickReplies: "Suggested replies"
};
function mergeLabels(labels) {
  return labels ? { ...DEFAULT_LABELS, ...labels } : DEFAULT_LABELS;
}
function actionableIn(state, kinds = ["approval", "question"]) {
  const items = state.order.map((o, index) => ({ o, index })).filter(({ o }) => o.kind === "approval" || o.kind === "question").map(({ o, index }) => {
    const record = o.kind === "approval" ? state.approvals.find((a) => a.approvalId === o.id) : state.questions.find((q) => q.questionId === o.id);
    return { id: o.id, kind: o.kind, state: String(record?.state ?? "open"), seq: index };
  });
  return fancyChatJs.pickActionable(items, kinds);
}

// src/suggestions.ts
function quickRepliesHidden(state, options = {}) {
  if (options.hidden) return true;
  if (state.turns.some((t) => t.state !== "settled")) return true;
  if (state.approvals.some((a) => a.state === "pending" || a.state === "deciding")) return true;
  if (state.questions.some((q) => (q.state ?? "open") === "open")) return true;
  const messages = state.messages.filter((m) => !m.retracted);
  const last = messages.length > 0 ? messages[messages.length - 1] : void 0;
  return !last || last.author?.kind === "human";
}
function suggestionsOf(state) {
  const entry = state.suggestions;
  if (!entry || typeof entry !== "object") return [];
  const { turnId, items } = entry;
  const newest = state.turns.length > 0 ? state.turns[state.turns.length - 1] : void 0;
  if (typeof turnId !== "string" || !newest || newest.turnId !== turnId || !Array.isArray(items)) return [];
  const out = [];
  for (const item of items) {
    if (item && typeof item === "object" && typeof item.id === "string" && item.id !== "" && typeof item.text === "string" && item.text !== "") {
      out.push({ id: item.id, text: item.text });
    }
  }
  return out;
}
function suggestionDraft(suggestion) {
  return { v: 1, text: suggestion.text, pills: [], attachments: [] };
}
function suggestionMessage(suggestion) {
  return { parts: [{ id: "p1", kind: "text", format: "plain", text: suggestion.text }] };
}

// src/sendOutcome.ts
var BEHIND_THE_RESPONSE = /* @__PURE__ */ new Set(["sending", "sent"]);
var NOTHING_TO_SAY = /* @__PURE__ */ new Set(["sent", "delivered"]);
function sendOutcomeOf(state, sent) {
  if (!sent) return null;
  const message = sent.messageId ? state.messages.find((m) => m.id === sent.messageId) : void 0;
  const projected = message?.delivery ?? null;
  const delivery = projected !== null && !BEHIND_THE_RESPONSE.has(projected) ? projected : sent.delivery;
  if (NOTHING_TO_SAY.has(delivery)) return null;
  if (delivery === sent.delivery) return sent;
  return { ...sent.messageId ? { messageId: sent.messageId } : {}, delivery };
}
function useAgentThread(options) {
  const { transport, initial, nudge, actionableKinds, store: shared } = options;
  const store = react.useMemo(() => shared ?? createThreadStore({ transport, ...initial ? { initial } : {}, ...nudge ? { nudge } : {} }), [transport, shared]);
  react.useEffect(() => {
    store.start();
    return () => store.stop();
  }, [store]);
  react.useEffect(() => {
    if (!initial || !(initial.lastSeq > store.getSnapshot().lastSeq)) return;
    store.ingest([
      {
        v: 1,
        seq: initial.lastSeq,
        threadId: "",
        at: (/* @__PURE__ */ new Date()).toISOString(),
        type: "thread.snapshot",
        actor: { kind: "system", id: "fancy-chat-ui" },
        data: { snapshot: initial }
      }
    ]);
  }, [initial, store]);
  const [loadedCapabilities, setLoadedCapabilities] = react.useState(null);
  const capabilities = loadedCapabilities && loadedCapabilities.transport === transport ? loadedCapabilities.value : null;
  react.useEffect(() => {
    if (!transport.capabilities) return;
    let live = true;
    const setCapabilities = (value) => setLoadedCapabilities({ transport, value });
    transport.capabilities().then(
      (c) => {
        if (live && c && typeof c.cancel === "boolean") setCapabilities(c);
      },
      () => {
      }
    );
    return () => {
      live = false;
    };
  }, [transport]);
  const snapshot = react.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const kinds = actionableKinds ?? ["approval", "question"];
  const kindsKey = kinds.join(",");
  const actionableId = react.useMemo(() => actionableIn(snapshot.state, kindsKey.split(",")), [snapshot.version, kindsKey]);
  const activeTurn = react.useMemo(() => [...snapshot.state.turns].reverse().find((t) => t.state !== "settled") ?? null, [snapshot.version]);
  const [sent, setSent] = react.useState(null);
  const sendCount = react.useRef(0);
  const tracked = react.useCallback(
    (start) => {
      const n = ++sendCount.current;
      setSent(null);
      const mine = () => n === sendCount.current;
      return Promise.resolve(start()).then(
        (r) => {
          if (mine()) setSent({ transport, outcome: { messageId: r.messageId, delivery: r.delivery } });
          return r;
        },
        (error) => {
          if (mine()) setSent({ transport, outcome: { delivery: "failed", reason: error instanceof Error ? error.message : String(error) } });
          throw error;
        }
      );
    },
    [transport]
  );
  const outcome = react.useMemo(
    () => sent && sent.transport === transport ? sendOutcomeOf(snapshot.state, sent.outcome) : null,
    [sent, transport, snapshot.version]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  const send = react.useCallback((input) => tracked(() => transport.send(input)), [transport, tracked]);
  const suggestions = react.useMemo(() => suggestionsOf(snapshot.state), [snapshot.version]);
  const sendSuggestion = react.useCallback((suggestion) => tracked(() => transport.send(suggestionMessage(suggestion))), [transport, tracked]);
  const cancel = react.useCallback((mode) => transport.cancel(mode), [transport]);
  const unsend = react.useCallback((id) => transport.unsend(id), [transport]);
  const retry = react.useCallback(
    (turnId) => {
      const retryTurn = transport.retry?.bind(transport);
      return retryTurn ? tracked(() => retryTurn(turnId)) : Promise.reject(new Error("This chat transport cannot retry a turn (no transport.retry)."));
    },
    [transport, tracked]
  );
  const revertUndo = react.useCallback((id) => transport.revertUndo(id), [transport]);
  const decide = react.useCallback(
    (input) => transport.decide(input.approvalId, {
      optionId: input.optionId,
      ...input.note ? { note: input.note } : {},
      ...input.edited !== void 0 ? { edited: input.edited } : {}
    }),
    [transport]
  );
  const answer = react.useCallback((input) => transport.answer(input.questionId, { values: input.values, notes: input.notes }), [transport]);
  return { ...snapshot, store, actionableId, activeTurn, send, cancel, unsend, revertUndo, decide, answer, capabilities, retry, suggestions, sendSuggestion, outcome };
}

// src/queue.ts
function queuedMessages(state) {
  return state.messages.filter((m) => m.delivery === "queued" && !m.retracted);
}

// src/triggers.ts
var PILL_KIND = /^[a-z][a-z0-9-]*$/;
function pillField(value) {
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (ch === "[" || ch === "]" || ch === "|" || code < 32 || code === 127) out += " ";
    else out += ch;
  }
  return out.trim();
}
function serializePill(ref) {
  if (!PILL_KIND.test(ref.kind)) throw new TypeError(`A pill kind is lower case letters, digits and dashes: "${ref.kind}".`);
  const target = pillField(ref.target).replace(/:/g, " ");
  return `[${ref.kind}:${target}|${pillField(ref.label) || target}]`;
}
function createTriggerRegistry(definitions = []) {
  const byChar = /* @__PURE__ */ new Map();
  const registry = {
    register(definition) {
      if ([...definition.char].length !== 1) throw new TypeError("A trigger is exactly one character.");
      if (byChar.has(definition.char)) throw new TypeError(`The trigger "${definition.char}" is already registered.`);
      if (!PILL_KIND.test(definition.kind)) throw new TypeError(`A pill kind is lower case letters, digits and dashes: "${definition.kind}".`);
      byChar.set(definition.char, definition);
      return registry;
    },
    triggers: () => [...byChar.values()].map((d) => ({
      char: d.char,
      ...d.label ? { label: d.label } : {},
      ...d.wordStart !== void 0 ? { wordStart: d.wordStart } : {},
      search: async (query) => {
        const found = await d.search(query);
        return (Array.isArray(found) ? found : []).map((item) => d.toItem ? d.toItem(item) : item);
      },
      serialize: (item) => serializePill({ kind: d.kind, target: d.toTarget ? d.toTarget(item) : item.id, label: item.label })
    })),
    chars: () => [...byChar.keys()]
  };
  for (const d of definitions) registry.register(d);
  return registry;
}
var PROFILE_ID = /^[a-z0-9][a-z0-9._-]{0,63}$/;
var EXTENSION_KIND = /^x-[a-z0-9][a-z0-9-]*\.[a-z0-9][a-z0-9._-]*$/;
function defineSurfaceProfile(profile) {
  if (!PROFILE_ID.test(profile.id)) throw new TypeError(`A surface profile id is lower case, up to 64 characters: "${profile.id}".`);
  for (const kind of profile.parts ?? []) {
    if (!fancyChatJs.CORE_PART_KINDS.includes(kind) && !EXTENSION_KIND.test(kind)) {
      throw new TypeError(`Unknown part kind in profile "${profile.id}": "${kind}".`);
    }
  }
  for (const kind of profile.hitl?.actionable ?? []) {
    if (kind !== "approval" && kind !== "question") throw new TypeError(`Unknown HITL kind in profile "${profile.id}": "${String(kind)}".`);
  }
  if (profile.layout && profile.layout !== "docked" && profile.layout !== "overlay" && profile.layout !== "page") {
    throw new TypeError(`Unknown layout in profile "${profile.id}": "${String(profile.layout)}".`);
  }
  return Object.freeze({ ...profile });
}
function profileAllowsPart(profile, kind) {
  return !profile?.parts || profile.parts.includes(kind);
}

exports.DEFAULT_LABELS = DEFAULT_LABELS;
exports.actionableIn = actionableIn;
exports.createHttpTransport = createHttpTransport;
exports.createThreadStore = createThreadStore;
exports.createTriggerRegistry = createTriggerRegistry;
exports.defineSurfaceProfile = defineSurfaceProfile;
exports.mergeLabels = mergeLabels;
exports.profileAllowsPart = profileAllowsPart;
exports.queuedMessages = queuedMessages;
exports.quickRepliesHidden = quickRepliesHidden;
exports.sendOutcomeOf = sendOutcomeOf;
exports.serializePill = serializePill;
exports.suggestionDraft = suggestionDraft;
exports.suggestionMessage = suggestionMessage;
exports.suggestionsOf = suggestionsOf;
exports.useAgentThread = useAgentThread;
//# sourceMappingURL=chunk-LN7TL3Q3.cjs.map
//# sourceMappingURL=chunk-LN7TL3Q3.cjs.map