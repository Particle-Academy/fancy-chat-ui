import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@particle-academy/react-fancy";

import { mergeLabels, type ChatLabels } from "./labels";
import type { QuickReply } from "./suggestions";

export { quickRepliesHidden, suggestionDraft, suggestionMessage, suggestionsOf, type QuickReply } from "./suggestions";

export interface QuickRepliesProps {
  /** Controlled: the chips to show, in order. Usually `chat.suggestions`. */
  suggestions: readonly QuickReply[];
  /**
   * A pick. Fill the composer (`suggestionDraft`) or send it as an ordinary
   * message (`chat.sendSuggestion`); a pick never decides, answers or calls a tool.
   */
  onSuggest: (suggestion: QuickReply) => void;
  labels?: Partial<ChatLabels>;
  className?: string;
}

/**
 * The chips: a labelled group of real buttons, so Tab reaches them and Enter or
 * Space picks one; the arrow keys move between them. Stable handles:
 * `data-fancy-chat-suggestions` on the group, `data-fancy-chat-suggestion="<id>"`
 * on each chip.
 */
export function QuickReplies(props: QuickRepliesProps): ReactNode {
  const { suggestions, onSuggest, className } = props;
  const labels = mergeLabels(props.labels);
  const group = useRef<HTMLDivElement>(null);
  if (suggestions.length === 0) return null;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const chips = Array.from(group.current?.querySelectorAll<HTMLButtonElement>("[data-fancy-chat-suggestion]") ?? []);
    const at = chips.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0 || chips.length === 0) return;
    e.preventDefault();
    const next = (at + (e.key === "ArrowRight" ? 1 : -1) + chips.length) % chips.length;
    chips[next]?.focus();
  };

  return (
    <div
      ref={group}
      role="group"
      aria-label={labels.quickReplies}
      data-fancy-chat-suggestions=""
      onKeyDown={onKeyDown}
      className={["flex flex-wrap gap-1.5", className].filter(Boolean).join(" ")}
    >
      {suggestions.map((s) => (
        <Button key={s.id} type="button" size="sm" data-fancy-chat-suggestion={s.id} onClick={() => onSuggest({ id: s.id, text: s.text })}>
          {s.text}
        </Button>
      ))}
    </div>
  );
}
