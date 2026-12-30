/**
 * The composer's data, described without react-fancy, so that nothing `./core`
 * reaches imports an HTML package, not even for a type. Each type is the twin of
 * a react-fancy one and must stay identical to it: the root entry hands these to
 * react-fancy's PromptInput. `tests/core/composer-types.ts` stops the type check
 * when one of them drifts. An alias stays an alias and an interface an interface:
 * only an alias is assignable to `Record<string, unknown>`.
 */

/** Twin of react-fancy `PromptDraftFile`. */
export interface ComposerDraftFile {
  /** Stable for the life of the draft. */
  id: string;
  name: string;
  /** MIME type, or `""` when it is not known. */
  type: string;
  bytes: number;
  /** The host's handle for the stored bytes. */
  ref?: string;
}

/** Twin of react-fancy `PromptDraftPill`: a paste held as a pill in the text. */
export type ComposerDraftPill =
  | { kind: "text"; id: string; text: string; label?: string }
  | { kind: "image"; id: string; label: string; file: ComposerDraftFile };

/** Twin of react-fancy `PromptDraft`: everything a composer holds, as JSON. */
export interface ComposerDraft {
  v: 1;
  text: string;
  pills: ComposerDraftPill[];
  attachments: ComposerDraftFile[];
}

/** Twin of react-fancy `PromptTriggerItem`: one row in an app-defined picker. */
export type ComposerTriggerItem = {
  id: string;
  label: string;
  description?: string;
};

/** Twin of react-fancy `PromptTrigger`: a character, its source, and the text a chosen item becomes. */
export type ComposerTrigger = {
  /** ONE character that opens the picker. */
  char: string;
  /** The picker's accessible name and header. Defaults to the character. */
  label?: string;
  search: (query: string) => ComposerTriggerItem[] | Promise<ComposerTriggerItem[]>;
  serialize?: (item: ComposerTriggerItem) => string;
  /** Open only at the start of the input or after white space. Default true. */
  wordStart?: boolean;
};
