import { ReactNode } from 'react';
import { ContentRendererProps } from '@particle-academy/react-fancy';
import { Part, PartRegistry } from '@particle-academy/fancy-chat-js';
import { C as ChatLabels } from './labels-DyIPcgDU.cjs';

/** Renders one part kind. Hosts register these for `x-*` kinds and for `chart`. */
type PartRenderer = (part: Part, ctx: PartRenderContext) => ReactNode;
interface PartRenderContext {
    streaming: boolean;
    labels: ChatLabels;
    renderPart: (part: Part) => ReactNode;
}
/** A host resolver for `file` / `image` refs. Returning null renders the name with no link. */
type RefResolver = (part: Part) => {
    href?: string;
    src?: string;
} | null;
interface PartViewProps {
    part: Part;
    /** True while this part is still streaming (its id is in the message's `open`). */
    streaming?: boolean;
    renderers?: Record<string, PartRenderer>;
    registry?: PartRegistry;
    resolveRef?: RefResolver;
    /** A card action with kind `post-back`: a recorded human action. It can never decide an approval. */
    onCardAction?: (part: Part, actionId: string) => void;
    /** Options for every text part's ContentRenderer (extensions, a markup holdBack, ...). */
    contentOptions?: Pick<ContentRendererProps, "extensions" | "copyButtons" | "onCopy" | "clipboardWriter" | "holdBack" | "transform" | "lineSpacing" | "sanitize">;
    /** How `approval` and `question` parts render: the thread places the HITL record here. */
    renderHitl?: (part: Part) => ReactNode;
    labels?: Partial<ChatLabels>;
    /** A surface profile's part kinds. Any other kind renders as its plain text. */
    allowedKinds?: readonly string[];
}
/**
 * One message part, composed from react-fancy. Text goes through
 * ContentRenderer (sanitised; held back while streaming), code through
 * CodeBlock, tables through Table. A kind nobody registered renders its plain
 * text in a chip, never silently dropped.
 */
declare function PartView(props: PartViewProps): ReactNode;

export { type PartRenderer as P, type RefResolver as R, type PartViewProps as a, type PartRenderContext as b, PartView as c };
