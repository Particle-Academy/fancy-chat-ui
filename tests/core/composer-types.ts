/*
 * Type-only: `npm run lint` checks it, no test runs it. `src/composerTypes.ts`
 * repeats five react-fancy types so that `./core` never imports react-fancy. If
 * react-fancy changes one, `Same` turns false here and the type check stops.
 */
import type { PromptDraft, PromptDraftFile, PromptDraftPill, PromptTrigger, PromptTriggerItem } from "@particle-academy/react-fancy";

import type { ComposerDraft, ComposerDraftFile, ComposerDraftPill, ComposerTrigger, ComposerTriggerItem } from "../../src/composerTypes";

/** Flattens a type, nested objects included, so an interface and an alias compare by content. */
type Flat<T> = T extends (...args: infer A) => infer R ? (...args: Flat<A>) => Flat<R> : T extends object ? { [K in keyof T]: Flat<T[K]> } : T;
type Same<A, B> = (<T>() => T extends Flat<A> ? 1 : 2) extends <T>() => T extends Flat<B> ? 1 : 2 ? true : false;
type Holds<T extends true> = T;

export type Twins = [
  Holds<Same<ComposerDraftFile, PromptDraftFile>>,
  Holds<Same<ComposerDraftPill, PromptDraftPill>>,
  Holds<Same<ComposerDraft, PromptDraft>>,
  Holds<Same<ComposerTriggerItem, PromptTriggerItem>>,
  Holds<Same<ComposerTrigger, PromptTrigger>>,
];

// The comparison can say no: a missing optional field is a difference.
// @ts-expect-error
export type Differs = Holds<Same<Omit<ComposerTriggerItem, "description">, PromptTriggerItem>>;
