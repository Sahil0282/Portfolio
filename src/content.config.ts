/**
 * Content collections. Adding a project = adding one Markdown file to
 * src/content/projects/ (see README → "Add a project"). The schema below is
 * the contract: the build fails with a readable error if a field is missing.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a 6-digit hex colour, e.g. #5b5bd6');

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: ({ image }) => {
    const figure = z.object({
      src: image(),
      alt: z.string().min(8),
      caption: z.string().optional(),
      /** Short title-bar label when shown in a window frame. */
      label: z.string().optional(),
      /** Mat color behind the screenshot: `dark` UIs sit on ink, `light` on paper. */
      tone: z.enum(['dark', 'light']).default('light'),
    });

    return z.object({
      title: z.string(),
      /** Lower numbers come first everywhere. */
      order: z.number(),
      /** Hide from the home page while keeping the case study live. */
      featured: z.boolean().default(true),
      /** A smaller thing, built to learn or for its own sake. On the home page
          the side projects share the closing slide instead of a turn each. */
      side: z.boolean().default(false),
      /** The project's identity colour (one hex). Tints its stage, numbers and
          accents in light and dark mode; pick something from the product. */
      accent: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/, 'accent must be a 6-digit hex colour, e.g. #5b5bd6')
        .default('#e0421f'),
      /** The question the project answers — the hook on every card. */
      question: z.string(),
      /** One or two sentences: what it is. */
      summary: z.string(),
      year: z.string(),
      /** e.g. "Solo project", "Team project". */
      kind: z.string(),
      /** Who made it, in one short line on the home page. Defaults to `kind`;
          on a team project, say which part is yours. */
      credit: z.string().optional(),
      /** The one result to remember, shown beside its name on the home page.
          Defaults to the first of `metrics`. Keep the label to a short line. */
      proof: z.object({ value: z.string(), label: z.string() }).optional(),
      /** The colours of its plates: background and text. Defaults to a pale
          tint of `accent`. */
      plate: z.object({ bg: hex, fg: hex }).optional(),
      /** What it is made of, from the answer on top down to the raw thing
          underneath. The home page takes the project apart into these. Keep
          `what` under about 95 characters so it fits two lines. */
      layers: z
        .array(
          z.object({
            name: z.string(),
            what: z.string(),
            /** The tools in this layer. */
            made: z.string().optional(),
            /** On a team project: this is the layer Sahil built. */
            mine: z.boolean().default(false),
            /** What its plate shows: a screenshot, or a few real lines of code
                or output. With neither, the plate carries its name. */
            image: image().optional(),
            code: z.string().optional(),
          }),
        )
        .min(2)
        .max(4)
        .optional(),
      /** One line: what *you* did. Keep it specific for team projects. */
      role: z.string(),
      stack: z.array(z.string()).min(1),
      links: z
        .array(
          z.object({
            label: z.string(),
            href: z.url(),
            /** Small print shown under the link (e.g. cold-start warnings). */
            note: z.string().optional(),
            /** An address that wakes its server, for free hosting that falls
                asleep. Fetched when a visitor reaches the project, so the demo
                is ready by the time they press it. */
            wake: z.url().optional(),
          }),
        )
        .default([]),
      /** The first metric is the headline number on cards. */
      metrics: z
        .array(
          z.object({
            value: z.string(),
            label: z.string(),
            note: z.string().optional(),
          }),
        )
        .min(1),
      /** Cover visual. Use `cover` (a screenshot) or `terminal` (real CLI output). */
      cover: figure.optional(),
      terminal: z
        .object({
          title: z.string(),
          /** Where the transcript comes from — shown under it. Must be real. */
          source: z.string(),
          lines: z.string(),
        })
        .optional(),
      /** Screens of a phone app, tall and without a frame. On their own they are
          the cover; next to a `cover` the first one stands in front of it. */
      phones: z.array(z.object({ src: image(), alt: z.string().min(8) })).max(3).optional(),
      phonesCaption: z.string().optional(),
      /** A second, smaller window layered over the cover: either a crop of a real
          screenshot (src + alt) or real output shown as code. */
      secondary: z
        .object({
          label: z.string(),
          src: image().optional(),
          alt: z.string().optional(),
          code: z.string().optional(),
          tone: z.enum(['dark', 'light']).default('dark'),
        })
        .refine((s) => !!s.src !== !!s.code, 'secondary needs exactly one of src or code')
        .refine((s) => !s.src || (s.alt && s.alt.length >= 8), 'secondary.src needs alt text')
        .optional(),
      /** Numbered steps drawn as a pipeline diagram inside the "Approach" section. */
      pipeline: z
        .array(
          z.object({
            step: z.string(),
            detail: z.string(),
          }),
        )
        .optional(),
      /** Extra screenshots shown under "Figures". */
      gallery: z.array(figure).default([]),
      /** Optional override for <meta name="description">. */
      description: z.string().optional(),
    });
  },
});

export const collections = { projects };
