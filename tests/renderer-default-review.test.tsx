import { describe, expect, it } from "vitest";
import { render, fireEvent } from "./react-dom";
import { PartView } from "../src/PartView";
import { ThinkingBlock, ActivityTimeline } from "../src/activity";
import { AgentThread } from "../src/AgentThread";
import { projectThread, type ThinkingEntry } from "@particle-academy/fancy-chat-js";
import { ev } from "./helpers";

const text = '![Picture](https://example.com/p.png)';
const thinking = { runId: "run", thinkingId: "think", text, live: false } as ThinkingEntry;

describe("explicit policy overrides", () => {
  for (const kind of ["part", "thinking", "timeline", "thread-rows", "thread-timeline"] as const) {
    it.each([undefined, false] as const)(`${kind}: undefined keeps protection; false restores legacy (%s)`, (sanitize) => {
      const contentOptions = { sanitize } as unknown as NonNullable<import("../src/PartView").PartViewProps["contentOptions"]>;
      const projection = projectThread([ev(1, "thinking.started", {}, { runId: "run" }), ev(2, "thinking.delta", { text }, { runId: "run" })]);
      const expanded = Object.fromEntries(projection.rows.map((row) => [row.id, true]));
      const element = kind === "part" ? <PartView part={{ id: "p", kind: "text", text }} contentOptions={contentOptions} />
        : kind === "thinking" ? <ThinkingBlock entry={thinking} expanded contentOptions={contentOptions} />
        : kind === "timeline" ? <ActivityTimeline id="activity" entries={[thinking]} running={false} expanded contentOptions={contentOptions} />
        : <AgentThread rows={projection.rows} state={projection.state} activity={kind === "thread-rows" ? "rows" : "timeline"} expanded={expanded} follow onFollowChange={() => {}} height={600} partViewProps={{ contentOptions }} />;
      const { container } = render(element);
      for (const toggle of container.querySelectorAll('[data-fancy-chat-thinking-toggle][aria-expanded="false"]')) fireEvent.click(toggle);
      expect(Boolean(container.querySelector("img"))).toBe(sanitize === false);
      if (sanitize !== false) expect(container.textContent).toContain("https://example.com/p.png");
    });
  }
});
