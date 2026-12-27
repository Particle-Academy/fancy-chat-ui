import { describe, expect, it } from "vitest";
import { projectThread } from "@particle-academy/fancy-chat-js";

import { AgentThread } from "../src/index";
import { ev } from "./helpers";
import { render } from "./react-dom";

/** What the thread shows for one agent message whose actor carries `label`. */
const shown = (label?: string) => {
  const actor = { kind: "agent" as const, id: "agent-7", ...(label === undefined ? {} : { label }) };
  const p = projectThread([
    ev(1, "message.created", { message: { id: "m_1", role: "assistant", parts: [{ id: "p", kind: "text", format: "plain", text: "Hello" }], delivery: "sent" } }, { actor }),
  ]);
  render(<AgentThread rows={p.rows} state={p.state} follow onFollowChange={() => {}} height={600} onDecide={() => {}} />);
  return document.querySelector('[data-fancy-chat-message="m_1"]')?.textContent ?? "";
};

describe("a message author's name", () => {
  it("is the actor's label", () => {
    const text = shown("Scheduler");
    expect(text).toContain("Scheduler");
    expect(text).not.toContain("agent-7");
  });

  it.each([["no label", undefined], ["an empty label", ""], ["a label of spaces", "   "]])("is the id with %s", (_, label) => {
    expect(shown(label)).toContain("agent-7");
  });

  it("is plain text, never markup", () => {
    expect(shown("<b>Admin</b>")).toContain("<b>Admin</b>");
  });
});
