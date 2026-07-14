import "server-only";

import sanitizeHtml from "sanitize-html";

/**
 * Sanitise rich text from the admin editor.
 *
 * Called on WRITE (in the product server action), never on read — so the
 * PDP can render `descriptionHtml` with dangerouslySetInnerHTML knowing
 * nothing unsafe was ever stored. Storing clean HTML means a single
 * mistake here cannot be re-exploited on every subsequent page view.
 *
 * The allow-list is deliberately narrow: this is a product description,
 * not a CMS page. No images, no iframes, no styles, no ids, no classes.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "ul",
    "ol",
    "li",
    "blockquote",
    "h2",
    "h3",
    "h4",
    "a",
    "hr",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
  },
  // No javascript:, no data: — only real links.
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesAppliedToAttributes: ["href"],
  transformTags: {
    // Any link that survives is treated as untrusted and cannot reach
    // window.opener.
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" },
    }),
    // Tiptap emits <b>/<i>; normalise to semantic tags.
    b: "strong",
    i: "em",
  },
  // Drop the contents of anything not allowed, rather than leaking script
  // bodies as visible text.
  nonTextTags: ["style", "script", "textarea", "option", "noscript"],
};

export function sanitizeRichText(dirty: string | null | undefined): string | null {
  if (!dirty) return null;
  const clean = sanitizeHtml(dirty, OPTIONS).trim();
  // Tiptap serialises an empty document as "<p></p>". Store NULL instead
  // so "has a description" is a simple null check everywhere else.
  if (!clean || clean === "<p></p>") return null;
  return clean;
}

/** Strip all markup — for meta descriptions and order emails. */
export function toPlainText(html: string | null | undefined, maxLength = 200): string {
  if (!html) return "";
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
}
