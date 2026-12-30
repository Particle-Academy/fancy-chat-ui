import { defineConfig } from "tsup";

export default defineConfig({
  // Four entries. `./core` is the chat logic with no HTML, for native apps; the
  // root entry re-exports the same code. `./knowledge` and `./charts` are OPTIONAL: the root entry
  // never imports them, so a host that uses neither pays for neither, and
  // fancy-echarts is only ever needed by `./charts`.
  entry: {
    index: "src/index.ts",
    core: "src/core.ts",
    knowledge: "src/knowledge/index.ts",
    charts: "src/charts/index.tsx",
  },
  format: ["esm", "cjs"],
  dts: true,
  // Shared code goes into chunks for CommonJS too, where tsup does not do it by
  // default. Without this the root and `./core` each carry their own copy in the
  // CommonJS build. tests/core/shared-code.test.tsx fails without it.
  splitting: true,
  // Every one of these is a peer. A bundled react-fancy would ship a second
  // component registry; a bundled fancy-chat-js a second copy of the contract
  // whose machines could disagree with the server's; a bundled fancy-echarts
  // a second ECharts.
  external: ["react", "react-dom", "@particle-academy/react-fancy", "@particle-academy/fancy-chat-js", "@particle-academy/fancy-echarts", "@particle-academy/prism-graph"],
  treeshake: true,
  clean: true,
  sourcemap: true,
  metafile: true,
});
