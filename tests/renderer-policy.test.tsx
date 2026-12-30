import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render } from "./react-dom";
import { PartView } from "../src/PartView";
import { ThinkingBlock, ActivityTimeline } from "../src/activity";
import { projectThread, type ThinkingEntry } from "@particle-academy/fancy-chat-js";
import { AgentThread } from "../src/AgentThread";
import { ev } from "./helpers";

const media = '![Picture](https://example.com/p.png)\n\n<img alt="Raw" src="https://example.com/raw.png" srcset="https://example.com/large.png 2x"><video poster="https://example.com/poster.png"></video><p class="foreign" id="message-owned" style="position:fixed;inset:0;background:url(https://example.com/bg.png)">answer</p>';
const thinking = (text: string, live = false): ThinkingEntry => ({ runId: "run", thinkingId: "think", text, live } as ThinkingEntry);

describe("untrusted text policy", () => {
  it("keeps syntax highlighting and plain-text copy for code parts", async () => {
    const previous = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    const writeText = vi.fn(async (_text: string) => {});
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    try {
      const { container } = render(<PartView part={{ id: "code", kind: "code", language: "js", code: "const n = 1;" }} />);
      expect(container.querySelector("code span")).not.toBeNull();
      await act(async () => { fireEvent.click(container.querySelector("[data-react-fancy-code-block-copy]")!); });
      expect(writeText).toHaveBeenCalledWith("const n = 1;");
    } finally {
      if (previous) Object.defineProperty(navigator, "clipboard", previous);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  });

  for (const live of [false, true]) {
    it.each(["part", "thinking", "timeline"])(`cleans %s, live=${live}`, (kind) => {
      const node = kind === "part" ? <PartView part={{ id: "p", kind: "text", text: media }} streaming={live} />
        : kind === "thinking" ? <ThinkingBlock entry={thinking(media, live)} expanded />
        : <ActivityTimeline id="activity" entries={[thinking(media, live)]} running={live} expanded />;
      const { container } = render(node);
      for (const toggle of container.querySelectorAll('[data-fancy-chat-thinking-toggle][aria-expanded="false"]')) fireEvent.click(toggle);
      expect(container.querySelector("img,video")).toBeNull();
      expect(container.querySelector('#message-owned,.foreign,[style*="fixed"],[style*="background"]')).toBeNull();
      expect(container.textContent).toContain("https://example.com/p.png");
    });
  }

  it.each(["tel:1", "sms:1", "ftp://example.com/x", "blob:https://example.com/x", "data:text/plain,x", "//example.com/x"])("drops %s in nested content and thinking", (href) => {
    const text = `<table><tr><td><a href="${href}">cell</a></td></tr></table><ul><li><a href="${href}">item</a></li></ul>`;
    const { container } = render(<><PartView part={{ id: "p", kind: "text", text }} /><ThinkingBlock entry={thinking(text)} expanded /></>);
    expect(container.querySelector("a[href]")).toBeNull();
  });

  it("allows a host to override the policy in text and thinking", () => {
    const contentOptions = { sanitize: { allowedTags: ["strong"] } };
    const text = "**bold** <em>plain</em>";
    const { container } = render(<><PartView part={{ id: "p", kind: "text", text }} contentOptions={contentOptions} /><ThinkingBlock entry={thinking(text)} expanded {...{ contentOptions }} /></>);
    expect(container.querySelectorAll("strong")).toHaveLength(2);
    expect(container.querySelector("em")).toBeNull();
  });

  it.each(["rows", "timeline"] as const)("forwards the host policy through AgentThread %s", (activity) => {
    const p = projectThread([ev(1, "thinking.started", {}, { runId: "run" }), ev(2, "thinking.delta", { text: "**bold** <em>plain</em>" }, { runId: "run" })]);
    const expanded = Object.fromEntries(p.rows.map((row) => [row.id, true]));
    const { container } = render(<AgentThread rows={p.rows} state={p.state} activity={activity} expanded={expanded} follow onFollowChange={() => {}} height={600} partViewProps={{ contentOptions: { sanitize: { allowedTags: ["strong"] } } }} />);
    for (const toggle of container.querySelectorAll('[data-fancy-chat-thinking-toggle][aria-expanded="false"]')) fireEvent.click(toggle);
    expect(container.querySelector("strong")?.textContent).toBe("bold");
    expect(container.querySelector("em")).toBeNull();
  });

  it("keeps normal prose, code, tables, task lists and nested extensions", () => {
    const contentOptions = { extensions: [{ tag: "answer-box", markdown: true, component: ({ children }: { children?: import("react").ReactNode }) => <section data-answer="">{children}</section> }] };
    const text = '**bold**\n\n- [x] done\n\n| A |\n|:--:|\n| x |\n\n```js\nconst n = 1;\n```\n\n<answer-box>\n**nested**\n</answer-box>';
    const { container } = render(<PartView part={{ id: "p", kind: "text", text }} contentOptions={contentOptions} />);
    expect(container.querySelector("strong")?.textContent).toBe("bold");
    expect(container.querySelector('input[type="checkbox"]')?.hasAttribute("checked")).toBe(true);
    expect(container.querySelector("th")?.getAttribute("align")).toBe("center");
    expect(container.querySelector("code")?.className).toBe("language-js");
    expect(container.querySelectorAll("[data-react-fancy-content-copy]")).toHaveLength(2);
    expect(container.querySelector("[data-answer] strong")?.textContent).toBe("nested");
  });
});
