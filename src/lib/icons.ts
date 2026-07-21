/**
 * Skill glyphs for the Skills legend.
 *
 * Real technology marks come from simple-icons (single-path, 24×24, monochrome)
 * — imported at BUILD TIME only, tree-shaken out of the client bundle, so this
 * adds zero runtime JS. They are rendered in the site's own phosphor palette
 * (fill: currentColor), never brand colours: the chart has one visual language.
 *
 * A few entries are concepts, not products, and have no brand logo (SQL, REST,
 * a vector store). Those get a hand-drawn glyph in the same filled 24×24 style
 * so the legend reads as one set. Java has no standalone simple-icon (trademark
 * removed) — OpenJDK, the real runtime, stands in.
 *
 * Each glyph is the INNER markup of a `<svg viewBox="0 0 24 24">`.
 */
import {
  siPython, siJavascript, siCplusplus, siDart, siMysql, siFastapi,
  siNodedotjs, siExpress, siReact, siTailwindcss, siFlutter, siMongodb,
  siFirebase, siDocker, siGit, siOpenjdk,
} from 'simple-icons';

type SimpleIcon = { path: string };
const brand = (icon: SimpleIcon): string => `<path d="${icon.path}" />`;

// ── Concept glyphs: filled, 24×24, same weight as the brand marks. ──
// SQL — a surveyed data store: the classic tiered database cylinder.
const SQL = `<path d="M12 2C7.58 2 4 3.79 4 6v12c0 2.21 3.58 4 8 4s8-1.79 8-4V6c0-2.21-3.58-4-8-4zm6 16c0 .69-2.28 2-6 2s-6-1.31-6-2v-2.27C7.42 18.53 9.55 19 12 19s4.58-.47 6-1.27V18zm0-4c0 .69-2.28 2-6 2s-6-1.31-6-2v-2.27C7.42 14.53 9.55 15 12 15s4.58-.47 6-1.27V14zM12 8C8.28 8 6 6.69 6 6s2.28-2 6-2 6 1.31 6 2-2.28 2-6 2z" />`;
// REST — request/response over HTTP, shown as a code mark: ‹ / ›.
const REST = `<path d="M8.6 16.4 4.2 12l4.4-4.4L7.2 6.2 1.4 12l5.8 5.8 1.4-1.4zm6.8 0 4.4-4.4-4.4-4.4 1.4-1.4L22.6 12l-5.8 5.8-1.4-1.4zM13.5 5.4l-3.1 13.2 1.95.46 3.1-13.2z" />`;
// ChromaDB — a vector store: connected embedding nodes.
const CHROMA =
  `<path d="M6 6 18 18M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0.45" />` +
  `<circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="6" r="2.2" />` +
  `<circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="18" r="2.2" />` +
  `<circle cx="12" cy="12" r="2.6" />`;

/** Skill display name → inner SVG markup. Keys match src/data.ts skill items. */
export const icons: Record<string, string> = {
  Python: brand(siPython),
  JavaScript: brand(siJavascript),
  'C++': brand(siCplusplus),
  Java: brand(siOpenjdk),
  Dart: brand(siDart),
  SQL,

  FastAPI: brand(siFastapi),
  'Node.js': brand(siNodedotjs),
  Express: brand(siExpress),
  REST,
  React: brand(siReact),
  Tailwind: brand(siTailwindcss),
  Flutter: brand(siFlutter),

  MongoDB: brand(siMongodb),
  MySQL: brand(siMysql),
  Firebase: brand(siFirebase),
  ChromaDB: CHROMA,
  Docker: brand(siDocker),
  Git: brand(siGit),
};
