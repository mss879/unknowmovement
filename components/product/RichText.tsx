/**
 * Renders the admin's rich text description.
 *
 * dangerouslySetInnerHTML is safe here for one specific reason: this HTML
 * was sanitised by lib/sanitize.ts on the way INTO the database, against a
 * narrow allow-list — no scripts, styles, iframes or event handlers. There
 * is no write path to products.description_html that skips it. If you add
 * one, it must sanitise too.
 *
 * Element styling lives in the `.um-rich` block in globals.css (the
 * typography plugin isn't installed, and one small rule set is cheaper
 * than the dependency).
 */
export function RichText({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`um-rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
