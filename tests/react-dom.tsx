import { act, createElement, useLayoutEffect, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

export { act };
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const roots = new Map<HTMLElement, { root: Root; mounted: boolean }>();

export function render(element: ReactNode) {
  const container = document.createElement("div");
  document.body.append(container);
  const record = { root: createRoot(container), mounted: true };
  roots.set(container, record);
  act(() => record.root.render(element));
  return {
    container,
    rerender(next: ReactNode) { act(() => record.root.render(next)); },
    unmount() {
      if (!record.mounted) return;
      act(() => record.root.unmount());
      record.mounted = false;
    },
  };
}
// tests/setup.ts keeps its original afterEach timing and calls this cleanup.
export function cleanup() {
  for (const [container, record] of roots) {
    if (record.mounted) act(() => record.root.unmount());
    if (container.parentNode === document.body) container.remove();
  }
  roots.clear();
}

export function renderHook<T, P = undefined>(read: (props: P) => T, options: { initialProps?: P } = {}) {
  let props = options.initialProps as P;
  const result = { current: undefined as T };
  function Probe() {
    const value = read(props);
    useLayoutEffect(() => { result.current = value; });
    return null;
  }
  const view = render(createElement(Probe));
  return {
    result,
    rerender(nextProps?: P) { props = nextProps as P; view.rerender(createElement(Probe)); },
    unmount: view.unmount,
  };
}

function dispatch(target: EventTarget, event: Event) {
  let accepted = false;
  act(() => { accepted = target.dispatchEvent(event); });
  return accepted;
}
export const fireEvent = {
  click(target: EventTarget, init: MouseEventInit = {}) {
    return dispatch(target, new MouseEvent("click", { bubbles: true, cancelable: true, ...init }));
  },
  keyDown(target: EventTarget, init: KeyboardEventInit = {}) {
    return dispatch(target, new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
  },
  change(target: HTMLElement, init: { target: { value: string } }) {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target), "value")?.set;
    if (!setter) throw new Error("The field has no native value setter");
    let accepted = false;
    act(() => {
      setter.call(target, init.target.value);
      accepted = target.dispatchEvent(new Event("change", { bubbles: true }));
    });
    return accepted;
  },
};

type Text = string | RegExp;
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
function matches(value: string, expected: Text) {
  if (expected instanceof RegExp) { expected.lastIndex = 0; return expected.test(normalize(value)); }
  return normalize(value) === normalize(expected);
}
function all() { return [...document.body.querySelectorAll<HTMLElement>("*")]; }
function unique(elements: HTMLElement[], description: string): HTMLElement {
  if (elements.length !== 1) throw new Error(`Expected one ${description}, found ${elements.length}`);
  return elements[0]!;
}
function labelledBy(element: HTMLElement) {
  return element.getAttribute("aria-labelledby")?.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
}
export const screen = {
  getByText(text: Text) {
    return unique(all().filter((element) => !["SCRIPT", "STYLE"].includes(element.tagName) && matches(
      [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent ?? "").join(""), text,
    )), `text ${String(text)}`);
  },
  getByLabelText(label: Text) {
    return unique(all().filter((element) => {
      const labels = (element as HTMLInputElement).labels;
      return (labels && [...labels].some((node) => matches(node.textContent ?? "", label)))
        || (element.hasAttribute("aria-label") && matches(element.getAttribute("aria-label")!, label))
        || (element.hasAttribute("aria-labelledby") && matches(labelledBy(element) ?? "", label));
    }), `field labelled ${String(label)}`);
  },
  getByDisplayValue(value: Text) {
    const found = [...document.body.querySelectorAll<HTMLElement>("input, textarea, select")].filter((element) =>
      element instanceof HTMLSelectElement
        ? [...element.selectedOptions].some((option) => matches(option.textContent ?? "", value))
        : matches((element as HTMLInputElement | HTMLTextAreaElement).value, value));
    return unique(found, `display value ${String(value)}`);
  },
};
