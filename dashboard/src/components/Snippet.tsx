import { snippetEdges, splitSnippet } from "@/lib/snippet";

/**
 * Renders a ts_headline snippet. Pass `fullText` (the whole highlight) to get a "…"
 * before/after the snippet when it starts or ends in the middle of the text.
 */
export function Snippet({ snippet, fullText }: { snippet: string; fullText?: string }) {
  // without the full text we can't tell, so no ellipsis (same output as before)
  const edges = fullText === undefined ? { start: false, end: false } : snippetEdges(snippet, fullText);
  return (
    <>
      {edges.start && <span aria-hidden="true">… </span>}
      {splitSnippet(snippet).map((p, i) => (p.match ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
      {edges.end && <span aria-hidden="true"> …</span>}
    </>
  );
}
