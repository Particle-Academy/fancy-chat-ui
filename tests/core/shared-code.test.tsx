import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { act } from "react";
import { describe, expect, it } from "vitest";
import type { ReactNode } from "react";
import type { ChatEvent } from "@particle-academy/fancy-chat-js";

import { ev } from "../helpers";
import { render } from "../react-dom";
import type * as Core from "../../src/core";
import type * as Root from "../../src/index";

const require = createRequire(import.meta.url);
/** By file URL, so Node loads the built file as an app would: not Vite. */
const built = (file: string) => import(/* @vite-ignore */ pathToFileURL(require.resolve(`../../dist/${file}`)).href);
const load = {
  ESM: async () => ({
    core: (await built("core.js")) as typeof Core,
    root: (await built("index.js")) as typeof Root,
  }),
  CommonJS: async () => ({ core: require("../../dist/core.cjs") as typeof Core, root: require("../../dist/index.cjs") as typeof Root }),
};

const EVENTS = [
  ev(1, "message.created", { message: { id: "m_1", role: "assistant", parts: [{ id: "p", kind: "text", format: "plain", text: "Hi there" }] } }),
  ev(2, "approval.requested", { approval: { approvalId: "ap_1", title: "Send?", summary: "", preview: [], options: [{ id: "yes", kind: "allow-once", label: "Send" }] } }, { actor: { kind: "system", id: "s" } }),
] as ChatEvent[];

/** The same package through either entry must be the same code, or a store from one is a stranger to the other. */
describe("the root entry and ./core share one build", () => {
  for (const format of ["ESM", "CommonJS"] as const) {
    it(`${format}: every value ./core exports is the root's own`, async () => {
      const { core, root } = await load[format]();
      const names = Object.keys(core) as (keyof typeof Core)[];
      expect(names).toContain("createThreadStore");
      expect(names).toContain("useAgentThread");
      for (const name of names) expect(core[name] === (root as unknown as typeof Core)[name], name).toBe(true);
    });

    it(`${format}: a store made through ./core drives the root's hook and views`, async () => {
      const { core, root } = await load[format]();
      const decided: unknown[] = [];
      const transport = { subscribe: () => () => {}, decide: async (id: string, input: unknown) => void decided.push([id, input]) } as unknown as Core.ChatTransport;
      const store = core.createThreadStore({ transport });
      let own: unknown;
      function Chat(): ReactNode {
        const chat = root.useAgentThread({ transport, store });
        own = chat.store;
        return <root.AgentThread rows={chat.rows} state={chat.state} follow onFollowChange={() => {}} height={600} onDecide={chat.decide} />;
      }
      const { container } = render(<Chat />);
      act(() => store.ingest(EVENTS));
      expect(own === store).toBe(true);
      expect(container.textContent).toContain("Hi there");
      await act(async () => container.querySelector<HTMLButtonElement>('[data-fancy-chat-option="yes"]')!.click());
      expect(decided).toEqual([["ap_1", { optionId: "yes" }]]);
    });
  }
});
