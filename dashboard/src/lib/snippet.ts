export interface SnippetPart {
  text: string;
  match: boolean;
}

export interface SnippetEdges {
  /** snippet begins somewhere in the middle of the full text */
  start: boolean;
  /** snippet stops before the end of the full text */
  end: boolean;
}

/**
 * Splits a ts_headline snippet into plain/matched parts.
 *
 * ts_headline does NOT escape the highlight text, so a saved highlight like
 * `<img src=x onerror=...>` would come back as live HTML. Instead of
 * dangerouslySetInnerHTML we only treat the exact <mark>/</mark> markers as structure
 * and render everything else as text (React escapes it).
 */
export function splitSnippet(snippet: string): SnippetPart[] {
  const parts: SnippetPart[] = [];
  let match = false;
  for (const piece of snippet.split(/(<\/?mark>)/)) {
    if (piece === "<mark>") match = true;
    else if (piece === "</mark>") match = false;
    else if (piece) {
      // gộp các đoạn liền nhau cùng loại cho gọn
      const last = parts[parts.length - 1];
      if (last && last.match === match) last.text += piece;
      else parts.push({ text: piece, match });
    }
  }
  return parts;
}

// collapse whitespace so line breaks / double spaces don't count as a difference
const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Works out whether a ts_headline snippet was cut at the start and/or end.
 *
 * ts_headline never adds "..." itself, it just returns a window of the original text
 * (without fragments, one contiguous piece). So we compare the snippet, minus the
 * <mark> tags, with the full highlight text: if the text doesn't start (end) with it,
 * words were dropped at that side and the UI should show an ellipsis.
 *
 * If the snippet can't be found in the text at all (weird markup in the text itself,
 * different normalisation...) we return false/false instead of guessing.
 */
export function snippetEdges(snippet: string, fullText: string): SnippetEdges {
  const plain = squash(splitSnippet(snippet).map((p) => p.text).join(""));
  const full = squash(fullText);
  const idx = plain ? full.indexOf(plain) : -1;
  if (idx < 0) return { start: false, end: false };
  // only real words count: ts_headline may drop a trailing "." or a leading quote,
  // and that alone shouldn't produce an ellipsis
  const hasWord = (s: string) => /[\p{L}\p{N}]/u.test(s);
  return {
    start: hasWord(full.slice(0, idx)),
    end: hasWord(full.slice(idx + plain.length)),
  };
}
