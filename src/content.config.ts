/**
 * Content collections. Adding a project = adding one Markdown file to
 * src/content/projects/ (see README → "Add a project"). The schema below is
 * the contract: the build fails with a readable error if a field is missing.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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
