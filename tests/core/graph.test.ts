// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));

/** What a declaration's relative import `./x.js` names on disk. */
function declarationOf(file: string): string {
  return file.replace(/\.cjs$/, ".d.cts").replace(/\.js$/, ".d.ts");
}

/** Every name the code uses, comments and strings left out. */
function identifiersIn(file: string): Set<string> {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
  const names = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) names.add(node.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

/** Walks the built files from an entry, following shared chunks. */
function reach(entry: string): { files: string[]; packages: string[] } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const queue = [resolve(dist, entry)];
  while (queue.length) {
    const file = queue.pop()!;
    if (files.has(file)) continue;
    if (!existsSync(file)) throw new Error(`${file} does not exist: run npm run build`);
    files.add(file);
    const info = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
    for (const r of info.typeReferenceDirectives) packages.add(r.fileName);
    for (const r of info.libReferenceDirectives) packages.add(`lib:${r.fileName}`);
    for (const { fileName } of [...info.importedFiles, ...info.referencedFiles]) {
      if (!fileName.startsWith(".")) packages.add(fileName);
      else queue.push(/\.d\.c?ts$/.test(file) ? declarationOf(resolve(dirname(file), fileName)) : resolve(dirname(file), fileName));
    }
  }
  return { files: [...files], packages: [...packages].sort() };
}

describe("what the built ./core entry reaches", () => {
  for (const [format, entry] of [["ESM", "core.js"], ["CommonJS", "core.cjs"]] as const) {
    it(`${format}: only react and fancy-chat-js`, () => {
      expect(reach(entry).packages).toEqual(["@particle-academy/fancy-chat-js", "react"]);
    });

    it(`${format}: makes no element, and names no global a native app lacks`, () => {
      const { files } = reach(entry);
      expect(files.length).toBeGreaterThan(1);
      const names = new Set(files.flatMap((f) => [...identifiersIn(f)]));
      // It feature-tests these two off globalThis and works without them (no-browser-globals.test.ts).
      expect(names).toContain("EventSource");
      expect(names).toContain("document");
      const lacking = [
        "createElement", "createPortal", "window", "navigator", "location", "localStorage", "sessionStorage", "crypto", "randomUUID",
        "structuredClone", "XMLHttpRequest", "TextEncoder", "TextDecoder", "ReadableStream", "getReader", "URL", "URLSearchParams",
        "FormData", "Blob", "Headers", "Request", "Response", "Buffer", "process",
      ];
      expect(lacking.filter((name) => names.has(name))).toEqual([]);
    });
  }

  for (const [format, entry] of [["ESM types", "core.d.ts"], ["CommonJS types", "core.d.cts"]] as const) {
    it(`${format}: only fancy-chat-js`, () => {
      expect(reach(entry).packages).toEqual(["@particle-academy/fancy-chat-js"]);
    });
  }

  it("a native app's TypeScript, with no DOM types, sees real types and not `any`", () => {
    const consumer = fileURLToPath(new URL("./native-consumer.ts", import.meta.url));
    const program = ts.createProgram([consumer], {
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      lib: ["lib.es2022.d.ts"],
      types: [],
      strict: true,
      skipLibCheck: true,
      noEmit: true,
    });
    const messages = ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, " "));
    expect(messages).toEqual([]);
    const names = program.getSourceFiles().map((f) => f.fileName);
    expect(names.some((n) => n.endsWith("/dist/core.d.ts"))).toBe(true);
    expect(names.filter((n) => /lib[.]dom|react-fancy|react-dom/.test(n))).toEqual([]);
  }, 60_000);

  it("the walk can see an HTML package: the root entry reaches react-fancy in all four", () => {
    for (const entry of ["index.js", "index.cjs", "index.d.ts", "index.d.cts"]) {
      expect(reach(entry).packages, entry).toContain("@particle-academy/react-fancy");
    }
  });

  it("the walk follows shared chunks: ./core and the root have one in common", () => {
    for (const ext of ["js", "cjs", "d.ts", "d.cts"]) {
      const core = reach(`core.${ext}`).files;
      const root = new Set(reach(`index.${ext}`).files);
      expect(core.filter((f) => root.has(f)).length, ext).toBeGreaterThan(0);
    }
  });

  it("fancy-chat-js itself imports nothing at runtime", () => {
    const require = createRequire(import.meta.url);
    const cjs = require.resolve("@particle-academy/fancy-chat-js");
    for (const file of [cjs, cjs.replace(/\.cjs$/, ".js")]) {
      expect(ts.preProcessFile(readFileSync(file, "utf8"), true, true).importedFiles, file).toEqual([]);
    }
  });
});
