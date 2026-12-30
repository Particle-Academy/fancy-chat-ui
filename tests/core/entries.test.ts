// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { exportsOf, type EntryExports } from "./exports-of";

const require = createRequire(import.meta.url);
const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
/** Read from the 0.6.1 tarball on npm. A later release may add a name; taking one away breaks apps. */
const published = JSON.parse(readFileSync(file("../fixtures/exports-0.6.1.json"), "utf8")) as Record<"index" | "knowledge" | "charts", EntryExports>;

async function runtimeNames(entry: string) {
  const esm = Object.keys((await import(/* @vite-ignore */ new URL(`../../dist/${entry}.js`, import.meta.url).href)) as object).sort();
  const cjs = Object.keys(require(`../../dist/${entry}.cjs`) as object).sort();
  return { esm, cjs };
}

describe("the entries 0.6.1 had", () => {
  for (const entry of ["index", "knowledge", "charts"] as const) {
    it(`${entry}: the same values and the same types, for import and require`, async () => {
      expect(await runtimeNames(entry)).toEqual({ esm: published[entry].values, cjs: published[entry].values });
      expect(exportsOf(file(`../../dist/${entry}.d.ts`))).toEqual(published[entry]);
      expect(exportsOf(file(`../../dist/${entry}.d.cts`))).toEqual(published[entry]);
    }, 60_000);
  }
});

const CORE: EntryExports = {
  values: [
    "DEFAULT_LABELS",
    "actionableIn",
    "createHttpTransport",
    "createThreadStore",
    "createTriggerRegistry",
    "defineSurfaceProfile",
    "mergeLabels",
    "profileAllowsPart",
    "queuedMessages",
    "quickRepliesHidden",
    "sendOutcomeOf",
    "serializePill",
    "suggestionDraft",
    "suggestionMessage",
    "suggestionsOf",
    "useAgentThread",
  ],
  types: [
    "AgentThreadApi",
    "ApprovalDecisionInput",
    "BackendCapabilities",
    "CancelOutcome",
    "ChatLabels",
    "ChatTransport",
    "ComposerDraft",
    "ComposerDraftFile",
    "ComposerDraftPill",
    "ComposerTrigger",
    "ComposerTriggerItem",
    "ConnectionState",
    "HttpTransportOptions",
    "IntervalOptions",
    "PillRef",
    "QuestionAnswerInput",
    "QuickReply",
    "SendInput",
    "SendOutcome",
    "SendResult",
    "SubscribeHandlers",
    "SurfaceLayout",
    "SurfaceProfile",
    "ThreadSnapshot",
    "ThreadStore",
    "ThreadStoreOptions",
    "TransportMode",
    "TriggerDefinition",
    "TriggerRegistry",
    "UseAgentThreadOptions",
  ],
};

describe("./core", () => {
  it("exports the chat logic and every type it needs", async () => {
    expect(await runtimeNames("core")).toEqual({ esm: CORE.values, cjs: CORE.values });
    expect(exportsOf(file("../../dist/core.d.ts"))).toEqual(CORE);
    expect(exportsOf(file("../../dist/core.d.cts"))).toEqual(CORE);
  }, 60_000);

  it("is in the package manifest, for import and require", () => {
    const pkg = JSON.parse(readFileSync(file("../../package.json"), "utf8")) as { exports: Record<string, unknown> };
    expect(pkg.exports["./core"]).toEqual({
      import: { types: "./dist/core.d.ts", default: "./dist/core.js" },
      require: { types: "./dist/core.d.cts", default: "./dist/core.cjs" },
    });
  });
});
