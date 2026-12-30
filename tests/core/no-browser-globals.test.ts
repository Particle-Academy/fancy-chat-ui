// @vitest-environment node
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const script = fileURLToPath(new URL("./no-browser-globals.mjs", import.meta.url));

/*
 * A React Native app has no document, EventSource, localStorage or
 * crypto.randomUUID, and its fetch answers with the whole text, never a stream.
 * The script deletes those globals from its own process, loads the BUILT ./core,
 * and drives it against a fake server. Not a phone: the engine is still V8.
 */
describe("the built ./core without browser globals", () => {
  for (const format of ["esm", "cjs"]) {
    it(`${format}: long-polls, sends, decides an approval, answers a question, stops and resumes`, () => {
      const run = spawnSync(process.execPath, [script, format], { encoding: "utf8", timeout: 30_000 });
      expect(run.stderr).toBe("");
      expect(run.status).toBe(0);
      expect(run.stdout.trim().split(/\r?\n/)).toEqual([
        "globals removed",
        "long-poll live",
        "message sent",
        "approval decided",
        "question answered",
        "server error survived",
        "stopped",
        "resumed after the last event",
        "sse mode falls back to long-poll",
        "interval mode without a document",
        "hook renders",
      ]);
    }, 40_000);
  }
});
