# Contributing to @particle-academy/fancy-chat-ui

Notes for anyone, human or agent, working ON this package's code. How to USE the
package is in [AGENTS.md](./AGENTS.md); what it is, is in [README.md](./README.md).
`CLAUDE.md` is a symlink to this file, so Claude Code reads these notes when it
works in this repo.

**This file describes THIS REPO'S CODE and nothing else.** Process rules live in
the envelope's `RULES.md` and must never be copied here.

## What this package is

React agent-chat surfaces (CC-fancy-0042), composed from react-fancy, rendering the
fancy-chat-js thread log a server projects Prism Harness runs into. `./knowledge`
reads prism-graph's TYPES (`import type` only: a runtime import would pull its
`node:sqlite` driver into a browser bundle; `tests/packaging.test.ts` fails on one).

## Layout

| file | what lives there |
|---|---|
| `src/core.ts` | The `./core` entry: the chat logic with no HTML, for native apps. Exports only; see invariant 15. |
| `src/hitl.ts`, `src/suggestions.ts`, `src/queue.ts` | Types and pure functions `./core` and a component both need. The component file re-exports them. |
| `src/composerTypes.ts` | The react-fancy composer types, repeated so `./core` need not import them. |
| `src/transport.ts` | HTTP transport: SSE, long-poll fallback, the POST routes. Sends no actor, ever. `wait` is milliseconds (what fancy-chat-php reads). |
| `src/store.ts` | Seq log + the fancy-chat-js reducer; gap repair; the optional nudge; drops a cancelled turn's tail by turnId. |
| `src/useAgentThread.ts` | The hook over the store, with `actionableId` and the actions. `send`, `sendSuggestion` and `retry` record the newest response for `outcome`. |
| `src/sendOutcome.ts` | `sendOutcomeOf`: the send outcome re-derived from the message's projected delivery, never left on the send response. |
| `src/AgentThread.tsx` | VirtualList + ChatMessage `body`; row renderers; HITL placement. |
| `src/AgentComposer.tsx` | PromptInput with per-thread drafts (`draftKey`), Stop, outcome line. |
| `src/PartView.tsx`, `src/activity.tsx`, `src/ApprovalCard.tsx`, `src/QuestionForm.tsx` | Parts, activity rows, HITL. |
| `src/QueueBar.tsx`, `src/UndoCountdown.tsx` | The queue behind a running turn; the undo window (a display: the server decides lateness). |
| `src/triggers.ts` | The trigger registry for PromptInput `triggers`, and the pill serialiser. No react-fancy import. |
| `src/profile.ts` | Surface profiles: validated at definition; parts and HITL kinds per surface. |
| `tests/e2e/` | `npm run test:e2e` against fancy-chat-php's `tests/e2e/serve.php`. Fails, never skips, without it. |
| `src/actionable.ts` | The one place a projected state becomes "which item is actionable". |
| `src/knowledge/` | OPTIONAL `./knowledge` entry: g282.1 validators (`shapes.ts`), `deriveIngestDisplay` (`ingest.ts`), `KnowledgeExplorer`. |
| `src/charts/` | OPTIONAL `./charts` entry: `chartSpecToOption` (`spec.ts`) and `chartPartRenderer` on fancy-echarts. The only file that imports fancy-echarts. |

## Invariants (each has a test, and a sabotage entry that proves it)

1. **Reuse, never reimplement** (owner, 2026-11-15). If a react-fancy primitive lacks
   something, add it there (PromptInput `running`/`onStop`/`draftKey`, ContentRenderer
   `holdBack`/`transform`, VirtualList `anchorOnPrepend`, ChatMessage `body` all came
   from this package's needs). The contract lives in fancy-chat-js; never copy a
   machine, a validator or the projection here.
2. **No decision carries an actor or a decision.** `decide` sends `{ optionId, note? }`;
   the server resolves both the actor and the decision.
3. **Tone and decision come from the option kind.** An option of an unknown kind is not
   offered.
4. **One actionable HITL item; an in-flight decision locks.** The lock is a ref, so it
   holds within one tick, before React re-renders.
5. **Links only to http(s)**, in card actions and resolved files, with `rel="noopener"`.
6. **Never drop a part.** An unknown kind renders `partToText` in a chip.
7. **The projected `state` is mutated in place by the store.** Memoise on
   `snapshot.version`, never on `state` identity.
8. **The root entry never reaches `./knowledge`, `./charts` or fancy-echarts.**
   `tests/packaging.test.ts` walks the built metafile from `dist/index.js`. `npm test`
   builds first (`pretest`), and the sabotage sweep runs `npm test` for this reason.
9. **Knowledge data carries `contractVersion: "g282.1"` or it is refused, never
   guessed.** The ingest rule lives in `deriveIngestDisplay` alone:
   - without `jobsAvailable`, only done or failed is shown;
   - with it, queued and running show only on a fresh worker heartbeat;
   - `unknown` is never rendered as running.

   No scope prop exists; the adapter binds the scope.
10. **Raw ECharts options render only with `allowRawOptions: true`.** Validity comes
    from fancy-chat-js `validatePart`, the same validator the servers run, and only
    keys `chartSpecToOption` names reach ECharts.

11. **One engine, many surfaces.** `store.start()`/`stop()` are reference-counted;
    a surface unmounting never disconnects the others.
12. **A pill label can never close or split its pill.** `serializePill` strips the
    grammar's delimiters and control characters.

13. **A quick reply is only ever a message, and hides behind every decision.**
    `src/QuickReplies.tsx` and `src/suggestions.ts`: a chip calls `onSuggest({ id, text })` only;
    `suggestionMessage` is one plain-text part and `sendSuggestion` uses `send`, never
    `decide` or `answer`. `quickRepliesHidden` hides them while any turn is unsettled,
    an approval is pending or deciding, a question is open, the newest message is the
    human's, or the host's `suggestionsHidden` is set. `suggestionsOf` reads
    `state.suggestions` defensively (the devDependency fancy-chat-js may predate it).

14. **Interval mode waits a bounded window for late quick replies.** The server makes
    them in a job after the settle, so after the newest turn settles `completed` the
    store's `suggestionsDue` keeps interval polling going until that turn's
    `suggestions.updated` arrives or `interval.suggestionsMs` (15000) passes, the last
    poll landing on the bound. A settle in the first answer (history) is dated by its
    own `at`, so loading an old thread opens no window.
    `tests/interval-late-quick-replies.test.tsx`.

15. **`./core` stays free of HTML.** `src/core.ts`, and every file it imports, imports only
    `react` and `@particle-academy/fancy-chat-js`: no react-dom, no react-fancy, no
    `.tsx` file, no Node module, and not a type from any of them either.
    - A type or pure function that a component and the core both need goes in a plain
      `.ts` file, and the component file re-exports it.
    - A browser global is read off `globalThis` and its absence handled, as
      `transport.ts` does for `EventSource` and `document`. A response is read
      through `ok`, `status` and `text()` only.
    - `src/composerTypes.ts` repeats five react-fancy types. When
      `tests/core/composer-types.ts` stops the type check, copy the change over.

    `tests/core/graph.test.ts` walks the built files, and
    `tests/core/no-browser-globals.test.ts` runs them with those globals removed.
16. **The root entry and `./core` are one copy of the code,** in the ESM and in the
    CommonJS build. `splitting: true` in `tsup.config.ts` does that for CommonJS, where it
    is off by default. `tests/core/shared-code.test.tsx` compares the functions.
17. **A new peer that `./core` does not need is an optional peer.** A required one is
    installed into every native app, and can stop its install over a React version.

## Dev dependencies

`@particle-academy/react-fancy` (`^6.33.0`) and `@particle-academy/fancy-chat-js`
(`^0.3.1`) come from npm. If a git pin is ever needed again, it must be HTTPS
(`git+https://github.com/Particle-Academy/<repo>.git#<40-char sha>`; never SSH, which a
CI runner cannot clone), and a git pin of a package that builds in `prepare` fails
`npm install` on CI with "Cannot read properties of null (reading 'edgesOut')".
`tests/packaging.test.ts` enforces the pin shape and refuses a `file:` path. To try an
unpushed sibling locally, use `npm install --no-save --install-links ../<repo>`, which
leaves the manifest alone.
