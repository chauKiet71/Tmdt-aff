/** Tells search engines what a page is about in their own format (schema.org). */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is written another way so that no text in the data can end the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}
