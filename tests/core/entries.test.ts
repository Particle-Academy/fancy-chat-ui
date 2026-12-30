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
