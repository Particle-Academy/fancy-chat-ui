// Run by no-browser-globals.test.ts, in its own process: node <this file> esm|cjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const format = process.argv[2];

// ---- 1. Take away what a native app does not have, or has only in part.
const GONE = [
  "window", "self", "document", "navigator", "location", "history", "localStorage", "sessionStorage", "indexedDB",
  "EventSource", "WebSocket", "XMLHttpRequest", "BroadcastChannel", "MessageChannel", "Worker",
  "crypto", "Crypto", "structuredClone", "queueMicrotask", "setImmediate", "clearImmediate", "requestAnimationFrame",
  "TextEncoder", "TextDecoder", "TextDecoderStream", "ReadableStream", "WritableStream", "TransformStream",
  "URL", "URLSearchParams", "URLPattern", "FormData", "Blob", "File", "FileReader", "Headers", "Request", "Response",
  "Event", "EventTarget", "CustomEvent", "MessageEvent", "DOMException", "performance", "atob", "btoa", "Buffer", "fetch",
];
for (const name of GONE) delete globalThis[name];
for (const name of GONE) assert.equal(typeof globalThis[name], "undefined", `${name} is still there`);
console.log("globals removed");

// ---- 2. A fake server, reached through a fetch no better than React Native's.
const human = { kind: "human", id: "u_1" };
const agent = { kind: "agent", id: "a_1" };
const system = { kind: "system", id: "server" };
const log = [];
const waiting = new Set();
const requests = [];
let failNext = false;
const push = (type, data, actor = agent) => {
  log.push({ v: 1, seq: log.length + 1, threadId: "t 1", at: "2026-01-01T00:00:00.000Z", type, actor, data });
  for (const wake of [...waiting]) wake();
};
/** Only `ok`, `status` and `text()`. Reading anything else (a streaming body, say) fails the run. */
const answer = (body, status = 200) =>
  new Proxy({}, {
    get(_, key) {
      if (key === "ok") return status >= 200 && status < 300;
      if (key === "status") return status;
      if (key === "text") return () => Promise.resolve(JSON.stringify(body));
      if (key === "then") return undefined;
      throw new Error(`the core read Response.${String(key)}`);
    },
  });
const BASE = "https://chat.example.com/fancy-chat";
globalThis.fetch = (url, init = {}) => {
  assert.equal(typeof url, "string");
  assert.ok(url.startsWith(`${BASE}/`), url);
  const path = url.slice(BASE.length);
  const body = init.body === undefined ? undefined : JSON.parse(init.body);
  requests.push({ method: init.method, path, body, headers: init.headers });
  const poll = /^\/threads\/t%201\/events\/poll\?after=(\d+)&wait=(\d+)$/.exec(path);
  if (poll) {
    if (failNext) {
      failNext = false;
      return Promise.resolve(answer({ error: "busy" }, 503));
    }
    const after = Number(poll[1]);
    const events = () => log.filter((e) => e.seq > after);
    if (events().length > 0 || poll[2] === "0") return Promise.resolve(answer({ events: events(), next: log.length }));
    return new Promise((done, reject) => {
      const wake = () => {
        waiting.delete(wake);
        done(answer({ events: events(), next: log.length }));
      };
      waiting.add(wake);
      init.signal.addEventListener("abort", () => {
        waiting.delete(wake);
        reject(new Error("Aborted"));
      });
    });
  }
  if (path === "/threads/t%201/messages") {
    const id = `m_${log.length + 1}`;
    push("message.created", { message: { id, role: "user", parts: body.parts, delivery: "sent" } }, human);
    return Promise.resolve(answer({ messageId: id, seq: log.length, delivery: "sent" }, 201));
  }
  if (path === "/approvals/ap_1/decision") {
    push("approval.decided", { approvalId: "ap_1", decision: "approve", optionId: body.optionId, note: body.note, decidedBy: human }, human);
    return Promise.resolve(answer({ ok: true }));
  }
  if (path === "/questions/q_1/answer") {
    push("question.answered", { questionId: "q_1", values: body.values, notes: body.notes, answeredBy: human }, human);
    return Promise.resolve(answer({ ok: true }));
  }
  return Promise.resolve(answer({ error: `no route ${path}` }, 404));
};

// ---- 3. The built files, as an app gets them.
const core = format === "cjs" ? createRequire(import.meta.url)("../../dist/core.cjs") : await import("../../dist/core.js");

const until = async (what, check) => {
  for (let i = 0; i < 500; i += 1) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 5));
  }
  throw new Error(`timed out waiting for: ${what}`);
};
const polls = () => requests.filter((r) => r.path.includes("/events/poll"));
const post = (part) => requests.find((r) => r.method === "POST" && r.path.includes(part));

const transport = core.createHttpTransport({ baseUrl: `${BASE}/`, threadId: "t 1", retryMs: 5, minPollGapMs: 1, headers: () => ({ Authorization: "Bearer example" }) });
const store = core.createThreadStore({ transport });
const now = () => store.getSnapshot();

push("message.created", { message: { id: "m_hello", role: "assistant", parts: [] } });
store.start();
await until("the first event", () => now().state.messages.length === 1);
assert.equal(now().mode, "poll");
assert.equal(now().connection, "polling");
// The next poll is held by the server, and a streamed part arrives through it.
await until("a held poll", () => waiting.size === 1);
assert.equal(polls().at(-1).path, "/threads/t%201/events/poll?after=1&wait=25000");
assert.equal(polls().at(-1).headers.Authorization, "Bearer example");
push("part.started", { messageId: "m_hello", part: { id: "p", kind: "text", format: "markdown", text: "Hel" } });
push("part.delta", { messageId: "m_hello", partId: "p", text: "lo" });
push("part.completed", { messageId: "m_hello", partId: "p" });
await until("the streamed text", () => now().state.messages[0].parts[0]?.text === "Hello" && now().lastSeq === 4);
console.log("long-poll live");

const sent = await transport.send(core.suggestionMessage({ id: "s1", text: "Go on" }));
await until("the sent message", () => now().state.messages.some((m) => m.id === sent.messageId));
assert.deepEqual(post("/messages").body, { parts: [{ id: "p1", kind: "text", format: "plain", text: "Go on" }] });
console.log("message sent");

push("approval.requested", { approval: { approvalId: "ap_1", title: "Send?", summary: "", preview: [], options: [{ id: "yes", kind: "allow-once", label: "Send" }] } }, system);
push("question.asked", { question: { questionId: "q_1", prompt: "When?", fields: [{ id: "f", type: "text", required: true }], allowNote: false } }, system);
await until("the approval and the question", () => now().state.questions.length === 1);
assert.equal(core.actionableIn(now().state), "ap_1");
assert.equal(core.quickRepliesHidden(now().state), true);
await transport.decide("ap_1", { optionId: "yes", note: "fine" });
await until("the decision", () => now().state.approvals[0].state === "approved");
assert.deepEqual(post("/decision").body, { optionId: "yes", note: "fine" });
assert.equal(core.actionableIn(now().state), "q_1");
console.log("approval decided");

await transport.answer("q_1", { values: { f: "Monday" }, notes: {} });
await until("the answer", () => now().state.questions[0].state === "answered");
assert.equal(core.actionableIn(now().state), null);
console.log("question answered");

// A failed poll is reported, retried, and over once one succeeds.
const warnings = [];
const warn = console.warn;
console.warn = (m) => warnings.push(m);
failNext = true;
push("message.created", { message: { id: "m_2", role: "assistant", parts: [] } });
await until("the failure", () => warnings.length === 1);
await until("the retry", () => waiting.size === 1);
push("message.created", { message: { id: "m_2b", role: "assistant", parts: [] } });
await until("the recovery", () => now().error === null);
console.warn = warn;
assert.match(warnings[0], /HTTP 503/);
assert.equal(now().dropped, 0);
console.log("server error survived");

// The app goes to the background: the held request ends and nothing polls on.
store.stop();
assert.equal(waiting.size, 0);
assert.equal(now().connection, "closed");
const before = polls().length;
await new Promise((r) => setTimeout(r, 60));
assert.equal(polls().length, before);
console.log("stopped");

const last = now().lastSeq;
push("message.created", { message: { id: "m_3", role: "assistant", parts: [] } });
store.start();
await until("the missed event", () => now().state.messages.some((m) => m.id === "m_3"));
assert.equal(polls()[before].path, `/threads/t%201/events/poll?after=${last}&wait=25000`);
store.stop();
console.log("resumed after the last event");

const sse = core.createThreadStore({ transport: core.createHttpTransport({ baseUrl: BASE, threadId: "t 1", mode: "sse" }) });
sse.start();
await until("the log over the fallback", () => sse.getSnapshot().lastSeq === log.length);
assert.equal(sse.getSnapshot().mode, "poll");
sse.stop();
console.log("sse mode falls back to long-poll");

const interval = core.createThreadStore({ transport: core.createHttpTransport({ baseUrl: BASE, threadId: "t 1", mode: "interval" }) });
interval.start();
await until("the log over interval mode", () => interval.getSnapshot().lastSeq === log.length);
await until("idle", () => interval.getSnapshot().connection === "idle");
interval.stop();
console.log("interval mode without a document");

function Rows() {
  const chat = core.useAgentThread({ transport, store });
  return createElement("i", null, `${chat.rows.length} rows, ${chat.state.approvals[0].state}, ${core.mergeLabels().approval}`);
}
assert.equal(renderToStaticMarkup(createElement(Rows)), `<i>${now().rows.length} rows, approved, Approval needed</i>`);
console.log("hook renders");
