'use strict';

var chunkLN7TL3Q3_cjs = require('./chunk-LN7TL3Q3.cjs');
var react = require('react');
var reactFancy = require('@particle-academy/react-fancy');
var fancyChatJs = require('@particle-academy/fancy-chat-js');
var jsxRuntime = require('react/jsx-runtime');

var SAFE_HREF = /^https?:\/\//i;
var SAME_ORIGIN_PATH = /^\/(?![\/\\])/;
function asString(v) {
  return typeof v === "string" ? v : v === void 0 || v === null ? "" : String(v);
}
function HiddenHitl(props) {
  return /* @__PURE__ */ jsxRuntime.jsx("div", { ...props, hidden: true });
}
function PartView(props) {
  const { part, streaming = false, renderers, registry, resolveRef, onCardAction, contentOptions, renderHitl } = props;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  const renderPart = (child) => /* @__PURE__ */ jsxRuntime.jsx(PartView, { ...props, part: child, streaming: false });
  const ctx = { streaming, labels, renderPart };
  const handle = { "data-fancy-chat-part": part.id, "data-fancy-chat-part-kind": part.kind };
  const allowed = !props.allowedKinds || props.allowedKinds.includes(part.kind);
  const custom = allowed ? renderers?.[part.kind] : void 0;
  if (custom) return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, children: custom(part, ctx) });
  switch (allowed ? part.kind : "") {
    case "text":
      return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, children: part.format === "plain" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "whitespace-pre-wrap break-words", children: asString(part.text) }) : /* @__PURE__ */ jsxRuntime.jsx(reactFancy.ContentRenderer, { ...contentOptions, sanitize: contentOptions?.sanitize ?? reactFancy.CHAT_CONTENT_POLICY, value: asString(part.text), format: "markdown", streaming }) });
    case "code":
      return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.CodeBlock, { code: asString(part.code), title: typeof part.filename === "string" ? part.filename : void 0, language: asString(part.language) }) });
    case "table": {
      const columns = Array.isArray(part.columns) ? part.columns : [];
      const rows = Array.isArray(part.rows) ? part.rows : [];
      return /* @__PURE__ */ jsxRuntime.jsxs("div", { ...handle, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(reactFancy.Table, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Table.Head, { children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Table.Row, { children: columns.map((c) => /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Table.Column, { label: c.label }, c.key)) }) }),
          /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Table.Body, { children: rows.map((row, i) => /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Table.Row, { children: columns.map((c) => /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Table.Cell, { children: asString(row[c.key]) }, c.key)) }, i)) })
        ] }),
        typeof part.caption === "string" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "mt-1 text-xs", children: part.caption }) : null
      ] });
    }
    case "file": {
      const ref = resolveRef?.(part) ?? null;
      const href = ref?.href && SAFE_HREF.test(ref.href) ? ref.href : null;
      return /* @__PURE__ */ jsxRuntime.jsxs("div", { ...handle, className: "inline-flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: "zinc", variant: "soft", size: "sm", children: labels.file }),
        href ? /* @__PURE__ */ jsxRuntime.jsx("a", { href, rel: "noopener noreferrer", target: "_blank", className: "underline", children: asString(part.name) }) : /* @__PURE__ */ jsxRuntime.jsx("span", { children: asString(part.name) })
      ] });
    }
    case "image": {
      const ref = resolveRef?.(part) ?? null;
      const src = ref?.src && (SAFE_HREF.test(ref.src) || SAME_ORIGIN_PATH.test(ref.src)) ? ref.src : null;
      return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, children: src ? /* @__PURE__ */ jsxRuntime.jsx("img", { src, alt: asString(part.alt), width: typeof part.width === "number" ? part.width : void 0, height: typeof part.height === "number" ? part.height : void 0, className: "max-w-full rounded" }) : /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { children: fancyChatJs.partToText(part, registry) }) });
    }
    case "card": {
      const body = Array.isArray(part.body) ? part.body : [];
      const actions = Array.isArray(part.actions) ? part.actions : [];
      const fields = Array.isArray(part.fields) ? part.fields : [];
      return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, "data-fancy-chat-card-type": asString(part.cardType), children: /* @__PURE__ */ jsxRuntime.jsxs(reactFancy.Card, { children: [
        typeof part.title === "string" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Header, { children: part.title }) : null,
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Body, { children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col gap-2", children: [
          body.map((child) => /* @__PURE__ */ jsxRuntime.jsx(PartView, { ...props, part: child, streaming: false }, child.id)),
          fields.length ? /* @__PURE__ */ jsxRuntime.jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm", children: fields.map((f, i) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "contents", children: [
            /* @__PURE__ */ jsxRuntime.jsx("dt", { className: "font-medium", children: f.label }),
            /* @__PURE__ */ jsxRuntime.jsx("dd", { children: f.value })
          ] }, i)) }) : null
        ] }) }),
        actions.length ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Footer, { children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex flex-wrap gap-2", children: actions.map(
          (a) => a.kind === "link" && a.href && SAFE_HREF.test(a.href) ? /* @__PURE__ */ jsxRuntime.jsx("a", { "data-fancy-chat-card-action": a.id, href: a.href, rel: "noopener noreferrer", target: "_blank", className: "underline", children: a.label }, a.id) : a.kind === "post-back" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "sm", "data-fancy-chat-card-action": a.id, onClick: () => onCardAction?.(part, a.id), disabled: !onCardAction, children: a.label }, a.id) : null
        ) }) }) : null
      ] }) });
    }
    case "approval":
    case "question": {
      const hitl = renderHitl ? renderHitl(part) : /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { children: fancyChatJs.partToText(part, registry) });
      const hidden = react.isValidElement(hitl) && hitl.type === HiddenHitl;
      return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, hidden: hidden || void 0, children: hitl });
    }
    default:
      return /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, "data-fancy-chat-part-unknown": "", children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: "zinc", variant: "outline", size: "sm", title: labels.unknownPart, children: fancyChatJs.partToText(part, registry) }) });
  }
}
var TONE_COLOR = { positive: "success", negative: "danger", neutral: "zinc" };
var STATE_COLOR = {
  pending: "warning",
  deciding: "warning",
  approved: "success",
  edited: "success",
  applied: "success",
  rejected: "zinc",
  "apply-failed": "danger",
  withdrawn: "zinc",
  expired: "zinc"
};
function ApprovalCard(props) {
  const { record, actionable, onDecide, allowNote = true, typedHint, partViewProps } = props;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  const [note, setNote] = react.useState("");
  const [busy, setBusy] = react.useState(false);
  const busyRef = react.useRef(false);
  const mounted = react.useRef(true);
  react.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const pending = record.state === "pending";
  const options = (record.options ?? []).map((o) => ({ option: o, ...fancyChatJs.optionTone(o.kind) })).filter((o) => o.tone !== null && o.decision !== null);
  const decide = (option, decision) => {
    if (busyRef.current || !actionable || !pending) return;
    busyRef.current = true;
    setBusy(true);
    const trimmed = note.trim();
    const settle = () => {
      busyRef.current = false;
      if (mounted.current) setBusy(false);
    };
    try {
      const result = onDecide({ approvalId: record.approvalId, optionId: option.id, decision, ...trimmed ? { note: trimmed } : {} });
      if (result && typeof result.then === "function") result.then(settle, settle);
      else settle();
    } catch (error) {
      settle();
      throw error;
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      "data-fancy-chat-approval": record.approvalId,
      "data-fancy-chat-approval-state": record.state,
      "data-fancy-chat-approval-actionable": actionable && pending ? "true" : "false",
      "data-fancy-chat-approval-busy": busy ? "true" : "false",
      "aria-busy": busy || void 0,
      children: /* @__PURE__ */ jsxRuntime.jsxs(reactFancy.Card, { children: [
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Header, { children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: STATE_COLOR[record.state] ?? "zinc", variant: "soft", size: "sm", "data-fancy-chat-approval-status": "", children: labels.approvalStates[record.state] ?? record.state }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "font-medium", children: record.title })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Body, { children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col gap-2", children: [
          record.summary ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { children: record.summary }) : null,
          (record.preview ?? []).map((part) => /* @__PURE__ */ jsxRuntime.jsx(PartView, { ...partViewProps, part }, part.id)),
          pending && allowNote ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-approval-note": "", children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Textarea, { label: labels.approvalNote, value: note, onValueChange: setNote, disabled: !actionable || busy, minRows: 1, autoResize: true }) }) : null,
          pending && typedHint ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-approval-typed-hint": "", children: typedHint }) : null,
          pending && !actionable ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs", children: labels.approvalWaiting }) : null,
          busy ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs", "aria-live": "polite", children: labels.approvalDeciding }) : null,
          record.state === "apply-failed" && record.error ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs text-[color:var(--fancy-error,var(--color-red-600))]", children: record.error }) : null
        ] }) }),
        pending ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Footer, { children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex flex-wrap gap-2", children: options.map(({ option, tone, decision }) => /* @__PURE__ */ jsxRuntime.jsx(
          reactFancy.Button,
          {
            size: "sm",
            color: TONE_COLOR[tone],
            "data-fancy-chat-option": option.id,
            "data-fancy-chat-option-kind": option.kind,
            "data-fancy-chat-option-tone": tone,
            disabled: !actionable || busy,
            onClick: () => decide(option, decision),
            children: option.label
          },
          option.id
        )) }) }) : null
      ] })
    }
  );
}
function QuestionForm(props) {
  const { question, draft, onDraftChange, onSubmit, actionable, onLater, onDismiss } = props;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  const [busy, setBusy] = react.useState(false);
  const busyRef = react.useRef(false);
  const mounted = react.useRef(true);
  react.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const open = (question.state ?? "open") === "open";
  const check = fancyChatJs.canSubmitAnswer(question, draft);
  const disabled = !actionable || busy;
  const setValue = (id, value) => onDraftChange({ values: { ...draft.values, [id]: value }, notes: { ...draft.notes } });
  const setNote = (id, note) => onDraftChange({ values: { ...draft.values }, notes: { ...draft.notes, [id]: note } });
  const submit = () => {
    if (busyRef.current || disabled || !check.ok || !open) return;
    busyRef.current = true;
    setBusy(true);
    const settle = () => {
      busyRef.current = false;
      if (mounted.current) setBusy(false);
    };
    const result = onSubmit({ questionId: question.questionId, values: draft.values, notes: draft.notes });
    if (result && typeof result.then === "function") result.then(settle, settle);
    else settle();
  };
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      "data-fancy-chat-question": question.questionId,
      "data-fancy-chat-question-state": question.state ?? "open",
      "data-fancy-chat-question-actionable": actionable && open ? "true" : "false",
      "aria-busy": busy || void 0,
      children: /* @__PURE__ */ jsxRuntime.jsxs(reactFancy.Card, { children: [
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Header, { children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: open ? "warning" : "success", variant: "soft", size: "sm", children: open ? labels.question : labels.questionAnswered }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "font-medium", children: question.prompt })
        ] }) }),
        open ? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Body, { children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col gap-3", children: [
            question.fields.map((field) => {
              const value = draft.values[field.id];
              const options = (field.options ?? []).map((o) => ({ value: o.id, label: o.label }));
              return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-field": field.id, "data-fancy-chat-field-type": field.type, className: "flex flex-col gap-1", children: [
                field.type === "single" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.RadioGroup, { label: field.label, required: field.required, list: options, value: typeof value === "string" ? value : void 0, onValueChange: (v) => setValue(field.id, v), disabled, orientation: "vertical" }) : field.type === "multi" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.CheckboxGroup, { label: field.label, required: field.required, list: options, value: Array.isArray(value) ? value : [], onValueChange: (v) => setValue(field.id, v), disabled, orientation: "vertical" }) : /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Textarea, { label: field.label, required: field.required, value: typeof value === "string" ? value : "", onValueChange: (v) => setValue(field.id, v), disabled, minRows: 1, autoResize: true }),
                question.allowNote && field.type !== "text" ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-field-note": field.id, children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Textarea, { label: labels.questionNote, value: draft.notes[field.id] ?? "", onValueChange: (v) => setNote(field.id, v), disabled, minRows: 1, autoResize: true }) }) : null
              ] }, field.id);
            }),
            !actionable ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs", children: labels.questionWaiting }) : null
          ] }) }),
          /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Card.Footer, { children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "sm", color: "brand", "data-fancy-chat-question-submit": "", disabled: disabled || !check.ok, onClick: submit, children: labels.questionSubmit }),
            onLater ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "sm", variant: "ghost", "data-fancy-chat-question-later": "", onClick: () => onLater(question.questionId), children: labels.questionLater }) : null,
            onDismiss ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "sm", variant: "ghost", "data-fancy-chat-question-dismiss": "", onClick: () => onDismiss(question.questionId), children: labels.questionDismiss }) : null
          ] }) })
        ] }) : null
      ] })
    }
  );
}
function useExpanded(expanded, onExpandedChange, initial = false) {
  const [own, setOwn] = react.useState(initial);
  const value = expanded ?? own;
  const set = (v) => {
    if (expanded === void 0) setOwn(v);
    onExpandedChange?.(v);
  };
  return [value, set];
}
function ThinkingBlock({ entry, expanded, onExpandedChange, labels: l, contentOptions }) {
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(l);
  const [open, setOpen] = useExpanded(expanded, onExpandedChange);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-thinking": entry.thinkingId ?? entry.runId, "data-fancy-chat-thinking-live": entry.live ? "true" : "false", className: "flex flex-col gap-1", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: entry.live ? "accent" : "zinc", variant: "soft", size: "sm", dot: entry.live, children: entry.live ? labels.thinkingLive : labels.thinking }),
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-thinking-toggle": "", "aria-expanded": open, onClick: () => setOpen(!open), children: open ? labels.hideThinking : labels.showThinking })
    ] }),
    open ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-thinking-text": "", className: "border-l-2 border-[color:var(--fancy-border,var(--color-zinc-200))] pl-3 text-sm opacity-80 dark:border-[color:var(--fancy-border-dark,var(--color-zinc-700))]", children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.ContentRenderer, { ...contentOptions, sanitize: contentOptions?.sanitize ?? reactFancy.CHAT_CONTENT_POLICY, value: entry.text, format: "markdown", streaming: entry.live }) }) : null
  ] });
}
function ToolOutput({ text, language, failure, cut, labels }) {
  const code = language !== null && language !== "" && language !== "text";
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-tool-output": "", "data-fancy-chat-tool-output-language": language ?? void 0, className: failure ? "rounded border border-[color:var(--fancy-p-danger-200,var(--color-red-200))] p-2 dark:border-[color:var(--fancy-p-danger-900,var(--color-red-900))]" : void 0, children: [
    code ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.CodeBlock, { code: text, language }) : /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: `whitespace-pre-wrap break-words font-mono text-xs ${failure ? "text-[color:var(--fancy-p-danger-700,var(--color-red-700))] dark:text-[color:var(--fancy-error-dark,var(--color-red-400))]" : ""}`, children: text }),
    cut ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { "data-fancy-chat-tool-output-truncated": "", className: "mt-1 text-xs opacity-70", children: labels.toolOutputTruncated }) : null
  ] });
}
var OUTCOME_COLOR = { running: "info", ok: "success", failure: "danger", refusal: "zinc" };
function ToolRow({ entry, expanded, onExpandedChange, onRetry, renderOutput, resolveOutput, maxOutputChars = 4e3, labels: l }) {
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(l);
  const [open, setOpen] = useExpanded(expanded, onExpandedChange);
  const outcome = entry.outcome ?? "running";
  const [loaded, setLoaded] = react.useState({ status: "idle" });
  const ref = entry.outputRef;
  react.useEffect(() => {
    if (!open || !resolveOutput || !ref || loaded.status !== "idle") return;
    let live = true;
    setLoaded({ status: "loading" });
    Promise.resolve().then(() => resolveOutput(ref, entry)).then(
      (r) => {
        if (!live) return;
        if (typeof r === "string") setLoaded({ status: "done", text: r, language: null });
        else if (r && typeof r.text === "string") setLoaded({ status: "done", text: r.text, language: typeof r.language === "string" ? r.language : null });
        else setLoaded({ status: "error" });
      },
      () => {
        if (live) setLoaded({ status: "error" });
      }
    );
    return () => {
      live = false;
    };
  }, [open, ref, resolveOutput]);
  const full = loaded.status === "done" ? loaded : null;
  const text = full ? full.text : entry.output ?? null;
  const language = full ? full.language : entry.outputLanguage ?? null;
  const failure = outcome === "failure";
  const showOutput = text !== null && (failure || open);
  const shown = text !== null && text.length > maxOutputChars ? text.slice(0, maxOutputChars) : text;
  const cut = text !== null && (text.length > maxOutputChars || entry.truncated && !full);
  const outcomeLabel = { running: labels.toolRunning, ok: labels.toolOk, failure: labels.toolFailure, refusal: labels.toolRefusal }[outcome];
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-tool": entry.toolCallId, "data-fancy-chat-tool-name": entry.name, "data-fancy-chat-tool-outcome": outcome, className: "flex flex-col gap-1", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-sm", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: "zinc", variant: "outline", size: "sm", children: entry.name }),
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: OUTCOME_COLOR[outcome] ?? "zinc", variant: outcome === "failure" ? "solid" : "soft", size: "sm", dot: outcome === "running", children: outcomeLabel }),
      entry.durationMs !== null ? (
        // `durationExact: false`: the backend bounded the time rather than measuring it.
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs", "data-fancy-chat-tool-duration": "", "data-fancy-chat-tool-duration-exact": entry.durationExact === false ? "false" : "true", children: entry.durationExact === false ? labels.durationAtMost(labels.durationMs(entry.durationMs)) : labels.durationMs(entry.durationMs) })
      ) : null,
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-tool-toggle": "", "aria-expanded": open, onClick: () => setOpen(!open), children: open ? labels.showLess : labels.showMore }),
      outcome === "failure" && onRetry ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", "data-fancy-chat-tool-retry": "", onClick: () => onRetry(entry.toolCallId), children: labels.toolRetry }) : null
    ] }),
    outcome === "running" && entry.progress ? /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-tool-progress": "", className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Progress, { value: entry.progress.fraction !== null ? Math.round(entry.progress.fraction * 100) : void 0, indeterminate: entry.progress.fraction === null, size: "sm" }),
      entry.progress.text ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs", children: entry.progress.text }) : null
    ] }) : null,
    showOutput && shown !== null ? /* @__PURE__ */ jsxRuntime.jsx(ToolOutput, { text: shown, language, failure, cut, labels }) : null,
    open && loaded.status === "loading" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { "data-fancy-chat-tool-output-loading": "", className: "text-xs opacity-70", children: labels.toolOutputLoading }) : null,
    open && loaded.status === "error" ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { "data-fancy-chat-tool-output-error": "", className: "text-xs text-[color:var(--fancy-error,var(--color-red-600))]", children: labels.toolOutputError }) : null,
    open ? /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-tool-args": "", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.CodeBlock, { code: JSON.stringify(entry.args, null, 2), language: "json", title: labels.toolArgs }),
      renderOutput ? renderOutput(entry) : null
    ] }) : null
  ] });
}
function PlanRow({ entry, onShowApproval, labels: l }) {
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(l);
  const done = entry.steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const doing = entry.steps.find((s) => s.status === "running" || s.status === "held");
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-plan": entry.runId, className: "flex flex-col gap-1 text-sm", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: "accent", variant: "soft", size: "sm", children: labels.plan(done, entry.steps.length) }),
      doing ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "text-xs", children: doing.title }) : null
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx("ol", { className: "flex flex-col gap-0.5 pl-4", children: entry.steps.map((s) => /* @__PURE__ */ jsxRuntime.jsxs("li", { "data-fancy-chat-plan-step": s.id, "data-fancy-chat-plan-step-status": s.status, "data-fancy-chat-plan-step-owner": s.owner, children: [
      s.title,
      s.status === "held" && s.approvalId && onShowApproval ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", className: "ms-2", "data-fancy-chat-plan-step-approval": s.approvalId, onClick: () => onShowApproval(s.approvalId), children: labels.heldOnApproval }) : null
    ] }, s.id)) })
  ] });
}
var isTool = (e) => "toolCallId" in e;
var TONE = { neutral: "zinc", running: "info", ok: "success", failure: "danger", refusal: "zinc" };
function ActivityTimeline({ id, entries, running, expanded, onExpandedChange, toolRowProps, labels: l, contentOptions }) {
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(l);
  const [toggled, setToggled] = react.useState(null);
  const open = expanded ?? toggled ?? running;
  const set = (v) => {
    if (expanded === void 0) setToggled(v);
    onExpandedChange?.(v);
  };
  const tools = entries.filter(isTool);
  const totalMs = tools.reduce((sum, t) => sum + (t.durationMs ?? 0), 0);
  const failedTools = tools.filter((t) => t.outcome === "failure");
  const failed = failedTools.length;
  const exact = tools.every((t) => t.durationMs === null || t.durationExact !== false);
  const summary = labels.activitySummary(tools.length, (totalMs / 1e3).toFixed(1), failed, exact);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-activity": id, "data-fancy-chat-activity-expanded": open ? "true" : "false", "data-fancy-chat-activity-running": running ? "true" : "false", className: "flex flex-col gap-1", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-sm", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: failed > 0 ? "danger" : running ? "info" : "zinc", variant: "soft", size: "sm", dot: running, children: /* @__PURE__ */ jsxRuntime.jsx("span", { "data-fancy-chat-activity-summary": "", children: summary }) }),
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-activity-toggle": "", "aria-expanded": open, onClick: () => set(!open), children: open ? labels.hideActivity : labels.showActivity })
    ] }),
    !open && failedTools.length > 0 ? (
      // Collapsed, a failure still shows: its row, whose failure text needs no expanding.
      /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-activity-failures": "", className: "flex flex-col gap-1", children: failedTools.map((t) => /* @__PURE__ */ jsxRuntime.jsx(ToolRow, { entry: t, ...toolRowProps, labels: l }, t.toolCallId)) })
    ) : null,
    open ? (
      // Not animated: an animated item stays hidden until it scrolls into view, and a
      // chat's activity must be readable the moment it lands (and in a virtual list).
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Timeline, { animated: false, children: entries.map((e) => {
        const tone = isTool(e) ? e.outcome ?? "running" : "neutral";
        return /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Timeline.Item, { color: TONE[tone] ?? "zinc", active: tone === "running", children: /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-activity-item": "", "data-fancy-chat-activity-tone": tone, children: isTool(e) ? /* @__PURE__ */ jsxRuntime.jsx(ToolRow, { entry: e, ...toolRowProps, labels: l }) : /* @__PURE__ */ jsxRuntime.jsx(ThinkingBlock, { entry: e, contentOptions, labels: l }) }) }, isTool(e) ? `tool:${e.toolCallId}` : `thinking:${e.thinkingId ?? e.runId}`);
      }) })
    ) : null
  ] });
}
function ModelError({ turn, onRetry, labels: l }) {
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(l);
  if (turn.state !== "settled" || turn.outcome !== "failed" && turn.outcome !== "refused") return null;
  const failed = turn.outcome === "failed";
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-turn-error": turn.turnId, "data-fancy-chat-turn-error-tone": failed ? "failure" : "neutral", role: "status", className: "flex flex-wrap items-center gap-2 text-sm", children: [
    /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: failed ? "danger" : "zinc", variant: "soft", size: "sm", children: failed ? labels.turnFailed(turn.reason) : labels.turnRefused }),
    failed && onRetry ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", "data-fancy-chat-turn-retry": "", onClick: () => onRetry(turn.turnId), children: labels.turnRetry }) : null
  ] });
}
function UndoCountdown({ entry, onRevert, now: fixedNow, tickMs = 250, totalMs, labels: l }) {
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(l);
  const [ownNow, setOwnNow] = react.useState(() => Date.now());
  const [busy, setBusy] = react.useState(false);
  react.useEffect(() => {
    if (fixedNow !== void 0 || entry.state !== "open") return;
    const id = setInterval(() => setOwnNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [fixedNow, entry.state, tickMs]);
  const now = fixedNow ?? ownNow;
  const { remainingMs, canRevert } = fancyChatJs.undoWindow(entry, now);
  const seconds = Math.ceil(remainingMs / 1e3);
  const revert = () => {
    if (!onRevert || busy || !canRevert) return;
    setBusy(true);
    const r = onRevert(entry.actionId);
    if (r && typeof r.then === "function") r.then(() => setBusy(false), () => setBusy(false));
    else setBusy(false);
  };
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-undo": entry.actionId, "data-fancy-chat-undo-state": entry.state, "data-fancy-chat-undo-remaining": remainingMs, className: "flex flex-wrap items-center gap-2 text-sm", children: [
    /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: entry.state === "reverted" ? "zinc" : entry.state === "committed" ? "success" : "warning", variant: "soft", size: "sm", children: entry.state === "open" ? labels.undoOpen(seconds) : entry.state === "committed" ? labels.undoCommitted : labels.undoReverted }),
    /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { children: entry.label }),
    entry.state === "open" && totalMs ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Progress, { value: Math.max(0, Math.min(100, Math.round(remainingMs / totalMs * 100))), size: "sm" }) : null,
    entry.state === "open" && onRevert ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", "data-fancy-chat-undo-revert": "", disabled: !canRevert || busy, onClick: revert, children: labels.undoRevert }) : null
  ] });
}
function QuickReplies(props) {
  const { suggestions, onSuggest, className } = props;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  const group = react.useRef(null);
  if (suggestions.length === 0) return null;
  const onKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const chips = Array.from(group.current?.querySelectorAll("[data-fancy-chat-suggestion]") ?? []);
    const at = chips.indexOf(document.activeElement);
    if (at < 0 || chips.length === 0) return;
    e.preventDefault();
    const next = (at + (e.key === "ArrowRight" ? 1 : -1) + chips.length) % chips.length;
    chips[next]?.focus();
  };
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      ref: group,
      role: "group",
      "aria-label": labels.quickReplies,
      "data-fancy-chat-suggestions": "",
      onKeyDown,
      className: ["flex flex-wrap gap-1.5", className].filter(Boolean).join(" "),
      children: suggestions.map((s) => /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { type: "button", size: "sm", "data-fancy-chat-suggestion": s.id, onClick: () => onSuggest({ id: s.id, text: s.text }), children: s.text }, s.id))
    }
  );
}
var EARLIER_ID = "__fancy_chat_earlier__";
function AgentThread(props) {
  const {
    rows,
    state,
    follow,
    onFollowChange,
    scrollToId,
    onScrollToIdResolved,
    onLoadEarlier,
    hasEarlier = true,
    height = "100%",
    estimateRowHeight = 72,
    ownRoles = ["user"],
    timeOf,
    onDecide,
    questionDrafts,
    onQuestionDraftChange,
    onAnswer,
    actionableKinds: actionableKindsProp,
    expanded,
    onExpandedChange,
    onRetryTool,
    partViewProps,
    renderRow,
    renderApproval: renderApprovalProp,
    className,
    profile,
    onEdit,
    onRevertUndo,
    onShowApproval,
    now,
    resolveToolOutput,
    renderToolOutput,
    maxToolOutputChars,
    activity = "rows",
    onRetryTurn,
    chat,
    suggestions,
    onSuggest,
    suggestionsHidden
  } = props;
  const chatRetry = chat?.retry;
  const retryTurn = onRetryTurn ?? (chatRetry ? (turnId) => void chatRetry(turnId) : void 0);
  const actionableKinds = actionableKindsProp ?? profile?.hitl?.actionable ?? ["approval", "question"];
  const [ownShowBranches, setOwnShowBranches] = react.useState(false);
  const showBranches = props.onShowBranchesChange ? props.showBranches ?? false : props.showBranches ?? ownShowBranches;
  const setShowBranches = (v) => props.onShowBranchesChange ? props.onShowBranchesChange(v) : setOwnShowBranches(v);
  const partProps = profile?.parts ? { ...partViewProps, allowedKinds: profile.parts } : partViewProps;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  const [unseen, setUnseen] = react.useState(0);
  const [ownDrafts, setOwnDrafts] = react.useState({});
  const drafts = questionDrafts ?? ownDrafts;
  const actionableId = chunkLN7TL3Q3_cjs.actionableIn(state, actionableKinds);
  const branchOf = react.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const b of state.branches ?? []) {
      map.set(b.supersededId, b.supersededId);
      for (const id of b.rowIds) if (!map.has(id)) map.set(id, b.supersededId);
    }
    return map;
  }, [state, rows]);
  const branchToggleAt = react.useMemo(() => new Map((state.branches ?? []).map((b) => [b.byId, b.supersededId])), [state, rows]);
  const items = react.useMemo(() => {
    const visible = rows.filter((r) => !(r.kind === "message" && r.retracted)).filter((r) => showBranches || !branchOf.has(r.id)).reduce((out, r) => {
      if (activity === "timeline" && (r.kind === "thinking" || r.kind === "tool")) {
        const run = r.runId ?? "_";
        const last = out[out.length - 1];
        const lastRun = last?.group ? last.group[0].runId ?? "_" : null;
        if (last?.group && lastRun === run) {
          last.group.push(r);
          return out;
        }
        out.push({ id: `activity:${r.id}`, row: null, group: [r] });
        return out;
      }
      out.push({ id: r.id, row: r });
      return out;
    }, []);
    return onLoadEarlier && hasEarlier ? [{ id: EARLIER_ID, row: null }, ...visible] : visible;
  }, [rows, onLoadEarlier, hasEarlier, showBranches, branchOf, activity]);
  const lastTurn = state.turns.length > 0 ? state.turns[state.turns.length - 1] : void 0;
  const approvalResults = /* @__PURE__ */ new Map();
  const isApprovalActionable = (approvalId) => !!onDecide && actionableId === approvalId;
  const customApproval = (record) => {
    if (!renderApprovalProp) return void 0;
    if (!approvalResults.has(record.approvalId)) {
      approvalResults.set(
        record.approvalId,
        renderApprovalProp(record, {
          actionable: isApprovalActionable(record.approvalId),
          onDecide: onDecide ?? (() => {
          }),
          labels
        })
      );
    }
    return approvalResults.get(record.approvalId);
  };
  const renderApproval = (approvalId) => {
    const record = state.approvals.find((a) => a.approvalId === approvalId);
    if (!record) return null;
    const actionable = isApprovalActionable(approvalId);
    const custom = customApproval(record);
    if (custom !== void 0) {
      const handle = {
        "data-fancy-chat-approval": record.approvalId,
        "data-fancy-chat-approval-state": record.state,
        "data-fancy-chat-approval-actionable": actionable && record.state === "pending" ? "true" : "false"
      };
      return custom === null ? /* @__PURE__ */ jsxRuntime.jsx(HiddenHitl, { ...handle }) : /* @__PURE__ */ jsxRuntime.jsx("div", { ...handle, children: custom });
    }
    return /* @__PURE__ */ jsxRuntime.jsx(
      ApprovalCard,
      {
        record,
        actionable,
        onDecide: onDecide ?? (() => {
        }),
        labels: props.labels,
        partViewProps: partProps
      }
    );
  };
  const approvalIsNull = (approvalId) => {
    const record = state.approvals.find((a) => a.approvalId === approvalId);
    return !!record && customApproval(record) === null;
  };
  const isCollapsed = (item) => {
    const row = item.row;
    if (!renderApprovalProp || !row || row.kind !== "approval" && row.kind !== "message") return false;
    if (renderRow?.(row) !== void 0) return false;
    if (row.kind === "approval") return approvalIsNull(row.approvalId);
    if (row.parts.length === 0 || row.open.length > 0 || row.superseded || row.author?.kind === "human" || branchToggleAt.has(row.id)) return false;
    if (row.delivery && row.delivery !== "sent" && row.delivery !== "delivered" || partProps?.renderers?.approval) return false;
    if (partProps?.allowedKinds && !partProps.allowedKinds.includes("approval")) return false;
    return row.parts.every((part) => part.kind === "approval" && approvalIsNull(String(part.approvalId)));
  };
  const renderQuestion = (questionId) => {
    const record = state.questions.find((q) => q.questionId === questionId);
    if (!record) return null;
    return /* @__PURE__ */ jsxRuntime.jsx(
      QuestionForm,
      {
        question: record,
        draft: drafts[questionId] ?? { values: {}, notes: {} },
        onDraftChange: (d) => onQuestionDraftChange ? onQuestionDraftChange(questionId, d) : setOwnDrafts((all) => ({ ...all, [questionId]: d })),
        onSubmit: onAnswer ?? (() => {
        }),
        actionable: !!onAnswer && actionableId === questionId,
        labels: props.labels
      }
    );
  };
  const renderHitl = (part) => part.kind === "approval" ? renderApproval(String(part.approvalId)) : part.kind === "question" ? renderQuestion(String(part.questionId)) : null;
  const renderMessage = (m) => {
    const streaming = m.open.length > 0;
    const status = m.delivery === "failed" ? "failed" : m.delivery === "sending" ? "pending" : streaming ? "streaming" : "sent";
    const message = {
      id: m.id,
      role: m.role,
      ...m.author ? { author: { name: m.author.label?.trim() ? m.author.label : m.author.id } } : {},
      content: "",
      createdAt: timeOf?.(m) ?? "",
      status
    };
    const body = /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex flex-col gap-2", children: m.parts.map((part) => /* @__PURE__ */ jsxRuntime.jsx(PartView, { ...partProps, part, streaming: m.open.includes(part.id), renderHitl, labels: props.labels }, part.id)) });
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        "data-fancy-chat-message": m.id,
        "data-fancy-chat-delivery": m.delivery ?? void 0,
        "data-fancy-chat-superseded": m.superseded ? "true" : "false",
        "data-fancy-chat-turn": m.turnId ?? void 0,
        "data-fancy-chat-branch": branchOf.get(m.id),
        className: m.superseded ? "opacity-60" : void 0,
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            reactFancy.ChatMessage,
            {
              message,
              ownRoles,
              body,
              actions: onEdit && m.author?.kind === "human" && ownRoles.includes(m.role) && !m.superseded && !m.retracted ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-edit": m.id, onClick: () => onEdit(m), children: labels.edit }) : void 0,
              labels: { pending: labels.delivery.sending ?? "Sending", failed: labels.delivery.failed ?? "Not sent" }
            }
          ),
          branchToggleAt.has(m.id) ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-branch-toggle": branchToggleAt.get(m.id), "aria-pressed": showBranches, onClick: () => setShowBranches(!showBranches), children: showBranches ? labels.hideEarlierVersion : labels.showEarlierVersion }) : null,
          m.delivery && m.delivery !== "sent" && m.delivery !== "delivered" && m.delivery !== "sending" && m.delivery !== "failed" ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-delivery-label": "", className: "mt-0.5 text-xs opacity-70", children: labels.delivery[m.delivery] ?? m.delivery }) : null,
          m.superseded ? /* @__PURE__ */ jsxRuntime.jsx("div", { className: "mt-0.5 text-xs opacity-70", children: labels.superseded }) : null
        ]
      }
    );
  };
  const toolRowProps = {
    ...resolveToolOutput ? { resolveOutput: resolveToolOutput } : {},
    ...renderToolOutput ? { renderOutput: renderToolOutput } : {},
    ...maxToolOutputChars !== void 0 ? { maxOutputChars: maxToolOutputChars } : {},
    ...onRetryTool ? { onRetry: onRetryTool } : {}
  };
  const renderOne = (item) => {
    if (item.group) {
      const running = item.group.some((e) => "toolCallId" in e ? e.outcome === null : e.live);
      return /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-row": "activity", className: "px-3 py-1.5", children: /* @__PURE__ */ jsxRuntime.jsx(
        ActivityTimeline,
        {
          id: item.id.slice("activity:".length),
          entries: item.group,
          running,
          expanded: expanded?.[item.id],
          onExpandedChange: onExpandedChange ? (v) => onExpandedChange(item.id, v) : void 0,
          toolRowProps,
          contentOptions: partProps?.contentOptions,
          labels: props.labels
        }
      ) });
    }
    if (!item.row) {
      return /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex justify-center py-2", children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "sm", variant: "ghost", "data-fancy-chat-load-earlier": "", onClick: onLoadEarlier, children: labels.loadEarlier }) });
    }
    const row = item.row;
    const custom = renderRow?.(row);
    if (custom !== void 0) return /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-row": row.kind, children: custom });
    const open = expanded?.[row.id];
    const setOpen = onExpandedChange ? (v) => onExpandedChange(row.id, v) : void 0;
    let body = null;
    switch (row.kind) {
      case "message":
        body = renderMessage(row);
        break;
      case "thinking":
        body = /* @__PURE__ */ jsxRuntime.jsx(ThinkingBlock, { entry: row, expanded: open, onExpandedChange: setOpen, contentOptions: partProps?.contentOptions, labels: props.labels });
        break;
      case "tool":
        body = /* @__PURE__ */ jsxRuntime.jsx(ToolRow, { entry: row, expanded: open, onExpandedChange: setOpen, ...toolRowProps, labels: props.labels });
        break;
      case "plan":
        body = /* @__PURE__ */ jsxRuntime.jsx(PlanRow, { entry: row, onShowApproval, labels: props.labels });
        break;
      case "approval":
        body = renderApproval(row.approvalId);
        break;
      case "question":
        body = renderQuestion(row.questionId);
        break;
      case "undo":
        body = /* @__PURE__ */ jsxRuntime.jsx(UndoCountdown, { entry: row, onRevert: onRevertUndo, now, labels: props.labels });
        break;
    }
    return /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-row": row.kind, "data-fancy-chat-branch": branchOf.get(row.id), className: "px-3 py-1.5", children: body });
  };
  const collapsed = renderApprovalProp ? items.filter(isCollapsed) : [];
  const collapsedKey = JSON.stringify(collapsed.map((item) => item.id));
  const listItems = react.useMemo(() => {
    const ids = new Set(JSON.parse(collapsedKey));
    return ids.size === 0 ? items : items.filter((item) => !ids.has(item.id));
  }, [items, collapsedKey]);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-thread": "", "data-fancy-chat-following": follow ? "true" : "false", className: ["relative flex min-h-0 flex-col", className].filter(Boolean).join(" "), style: { height }, children: [
    collapsed.length > 0 ? /* @__PURE__ */ jsxRuntime.jsx("div", { hidden: true, "data-fancy-chat-hidden-rows": "", children: collapsed.map((item) => /* @__PURE__ */ jsxRuntime.jsx("div", { children: renderOne(item) }, item.id)) }) : null,
    /* @__PURE__ */ jsxRuntime.jsx(
      reactFancy.VirtualList,
      {
        id: "fancy-chat-thread",
        "aria-label": labels.thread,
        items: listItems,
        renderRow: renderOne,
        height: "100%",
        estimateRowHeight,
        followTail: follow,
        onFollowChange,
        onUnseenChange: setUnseen,
        scrollToId: scrollToId ?? null,
        onScrollToIdResolved,
        anchorOnPrepend: true
      }
    ),
    onSuggest && suggestions && suggestions.length > 0 && !chunkLN7TL3Q3_cjs.quickRepliesHidden(state, { hidden: suggestionsHidden }) ? /* @__PURE__ */ jsxRuntime.jsx("div", { className: "px-3 py-1.5", children: /* @__PURE__ */ jsxRuntime.jsx(QuickReplies, { suggestions, onSuggest, labels: props.labels }) }) : null,
    lastTurn ? /* @__PURE__ */ jsxRuntime.jsx("div", { className: "px-3 py-1", children: /* @__PURE__ */ jsxRuntime.jsx(ModelError, { turn: lastTurn, onRetry: retryTurn, labels: props.labels }) }) : null,
    !follow ? /* @__PURE__ */ jsxRuntime.jsx("div", { className: "pointer-events-none absolute inset-x-0 bottom-2 flex justify-center", children: /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "sm", className: "pointer-events-auto", "data-fancy-chat-jump": "", "data-fancy-chat-unseen": unseen, onClick: () => onFollowChange(true), children: labels.jumpToLatest(unseen) }) }) : null
  ] });
}
var EMPTY_PROMPT_DRAFT = { v: 1, text: "", pills: [], attachments: [] };
function AgentComposer(props) {
  const { threadId, drafts, onDraftsChange, onSend, running = false, onStop, canStop = true, outcome, commands, mentions, budgetTokens = 0, usedTokens, meter = "hidden", aboveInput, attachments = true, disabled, placeholder, className } = props;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  const draft = drafts[threadId] ?? EMPTY_PROMPT_DRAFT;
  const triggers = props.triggers ? Array.isArray(props.triggers) ? props.triggers : props.triggers.triggers() : void 0;
  const typed = props.typedApproval ? fancyChatJs.matchTypedApproval(draft.text, props.typedApproval.approval, props.typedApproval.config) : null;
  const submit = async (text, attachments2) => {
    const result = await onSend({ threadId, text, attachments: attachments2 });
    if (result && result.ok === false) return { ok: false, ...result.error ? { error: result.error } : {} };
    return void 0;
  };
  const outcomeText = outcome ? outcome.delivery === "failed" ? labels.sendFailed(outcome.reason ?? labels.delivery.failed ?? "failed") : (labels.delivery[outcome.delivery] ?? outcome.delivery) + (outcome.reason ? ` (${outcome.reason})` : "") : null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-composer": threadId, "data-fancy-chat-running": running ? "true" : "false", "data-fancy-chat-can-stop": canStop ? "true" : "false", className, children: [
    /* @__PURE__ */ jsxRuntime.jsx(
      reactFancy.PromptInput,
      {
        draft,
        draftKey: threadId,
        onDraftChange: (d) => onDraftsChange({ ...drafts, [threadId]: d }),
        onSubmit: submit,
        running,
        onStop: canStop ? onStop : void 0,
        commands,
        mentions,
        triggers,
        budgetTokens,
        usedTokens,
        meter,
        aboveInput,
        attachments,
        disabled,
        placeholder: placeholder ?? labels.composerPlaceholder,
        labels: { stop: labels.stop }
      }
    ),
    typed ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-typed-approval": typed.decision, role: "status", className: "mt-1 text-xs text-[color:var(--fancy-p-warning-700,var(--color-amber-700))] dark:text-[color:var(--fancy-p-warning-400,var(--color-amber-400))]", children: labels.typedApproval(typed.decision) }) : null,
    outcomeText ? /* @__PURE__ */ jsxRuntime.jsx("div", { "data-fancy-chat-send-outcome": "", "data-fancy-chat-delivery": outcome?.delivery, role: "status", className: outcome?.delivery === "failed" ? "mt-1 text-xs text-[color:var(--fancy-error,var(--color-red-600))] dark:text-[color:var(--fancy-error-dark,var(--color-red-400))]" : "mt-1 text-xs opacity-70", children: outcomeText }) : null
  ] });
}
function QueueBar(props) {
  const { messages, onUnsend, onSendAll, onDiscardAll, onSendNow, onInterruptAndSend, queuedAt, now, sendNowAfterMs = 12e4 } = props;
  const labels = chunkLN7TL3Q3_cjs.mergeLabels(props.labels);
  if (messages.length === 0) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-fancy-chat-queue": "", "data-fancy-chat-queue-count": messages.length, className: "flex flex-col gap-1 rounded-md border border-[color:var(--fancy-border,var(--color-zinc-200))] p-2 text-sm dark:border-[color:var(--fancy-border-dark,var(--color-zinc-700))]", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Badge, { color: "warning", variant: "soft", size: "sm", children: labels.queued(messages.length) }),
      onSendAll ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", "data-fancy-chat-queue-send-all": "", onClick: onSendAll, children: labels.queueSendAll }) : null,
      onDiscardAll ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-queue-discard": "", onClick: onDiscardAll, children: labels.queueDiscard }) : null
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx("ul", { className: "flex flex-col gap-1", children: messages.map((m) => {
      const at = queuedAt?.(m);
      const waited = at !== void 0 && now !== void 0 ? now - at : 0;
      const canSendNow = !!onSendNow && at !== void 0 && now !== void 0 && waited >= sendNowAfterMs;
      const text = m.parts.map((p) => fancyChatJs.partToText(p)).join(" ");
      return /* @__PURE__ */ jsxRuntime.jsxs("li", { "data-fancy-chat-queued": m.id, className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Text, { className: "min-w-0 flex-1 truncate", children: text }),
        canSendNow ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", "data-fancy-chat-queue-send-now": m.id, onClick: () => onSendNow?.(m.id), children: labels.queueSendNow }) : null,
        onInterruptAndSend ? /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", color: "warning", "data-fancy-chat-queue-interrupt": m.id, onClick: () => onInterruptAndSend(m.id), children: labels.queueInterrupt }) : null,
        /* @__PURE__ */ jsxRuntime.jsx(reactFancy.Button, { size: "xs", variant: "ghost", "data-fancy-chat-queue-unsend": m.id, onClick: () => onUnsend(m.id), children: labels.queueUnsend })
      ] }, m.id);
    }) })
  ] });
}

Object.defineProperty(exports, "DEFAULT_LABELS", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.DEFAULT_LABELS; }
});
Object.defineProperty(exports, "actionableIn", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.actionableIn; }
});
Object.defineProperty(exports, "createHttpTransport", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.createHttpTransport; }
});
Object.defineProperty(exports, "createThreadStore", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.createThreadStore; }
});
Object.defineProperty(exports, "createTriggerRegistry", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.createTriggerRegistry; }
});
Object.defineProperty(exports, "defineSurfaceProfile", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.defineSurfaceProfile; }
});
Object.defineProperty(exports, "mergeLabels", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.mergeLabels; }
});
Object.defineProperty(exports, "profileAllowsPart", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.profileAllowsPart; }
});
Object.defineProperty(exports, "queuedMessages", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.queuedMessages; }
});
Object.defineProperty(exports, "quickRepliesHidden", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.quickRepliesHidden; }
});
Object.defineProperty(exports, "sendOutcomeOf", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.sendOutcomeOf; }
});
Object.defineProperty(exports, "serializePill", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.serializePill; }
});
Object.defineProperty(exports, "suggestionDraft", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.suggestionDraft; }
});
Object.defineProperty(exports, "suggestionMessage", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.suggestionMessage; }
});
Object.defineProperty(exports, "suggestionsOf", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.suggestionsOf; }
});
Object.defineProperty(exports, "useAgentThread", {
  enumerable: true,
  get: function () { return chunkLN7TL3Q3_cjs.useAgentThread; }
});
exports.ActivityTimeline = ActivityTimeline;
exports.AgentComposer = AgentComposer;
exports.AgentThread = AgentThread;
exports.ApprovalCard = ApprovalCard;
exports.EMPTY_PROMPT_DRAFT = EMPTY_PROMPT_DRAFT;
exports.ModelError = ModelError;
exports.PartView = PartView;
exports.PlanRow = PlanRow;
exports.QuestionForm = QuestionForm;
exports.QueueBar = QueueBar;
exports.QuickReplies = QuickReplies;
exports.ThinkingBlock = ThinkingBlock;
exports.ToolRow = ToolRow;
exports.UndoCountdown = UndoCountdown;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map