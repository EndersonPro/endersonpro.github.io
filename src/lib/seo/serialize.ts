// Adapted from product-sites packages/seo/src/jsonld/serialize.ts @ be352828
// Changed: none in behavior; only the provenance header.

/** Serialize JSON-LD safely for inline <script>: escape `<` and line separators. */
const LINE_SEPARATORS = new RegExp(
  `[${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`,
  "g",
);

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(LINE_SEPARATORS, (c) => `\\u${c.charCodeAt(0).toString(16)}`);
}
