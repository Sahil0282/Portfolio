/**
 * /og/<slug>.png — Open Graph images, rendered once at build time.
 * home, work, about, plus one per project (title + the question it answers).
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg, type OgCard } from '../../lib/og';
import { allProjects } from '../../lib/projects';
import { profile } from '../../data/profile';

const footer = `${profile.city}, ${profile.country}  ·  ${profile.email}`;

export const getStaticPaths = (async () => {
  const projects = await allProjects();
  const cards: { slug: string; card: OgCard }[] = [
    {
      slug: 'home',
      card: {
        eyebrow: `${profile.name}  ·  ${profile.role}`,
        lines: [[{ text: 'I build tools that make' }], [{ text: 'opaque systems' }, { text: 'legible.', italic: true }]],
        lensWord: 5,
        footer,
        footerRight: 'Open to SWE roles',
        size: 100,
      },
    },
    {
      slug: 'work',
      card: {
        eyebrow: `${profile.name}  ·  Work`,
        lines: [[{ text: 'Every project answers' }], [{ text: 'one' }, { text: 'good question.', italic: true }]],
        lensWord: 5,
        footer,
        footerRight: `${projects.length} case studies`,
        size: 100,
      },
    },
    {
      slug: 'about',
      card: {
        eyebrow: `${profile.name}  ·  About`,
        lines: [[{ text: 'I build software' }], [{ text: 'end to end.', italic: true }]],
        lensWord: 2,
        footer,
        footerRight: 'Graduating May 2027',
        size: 100,
      },
    },
    ...projects.map((p) => ({
      slug: p.id,
      card: {
        eyebrow: `${profile.name}  ·  Case study`,
        lines: [[{ text: p.data.title }], [{ text: p.data.question, italic: true }]],
        lensWord: 0,
        footer: `${p.data.year}  ·  ${p.data.kind}`,
        footerRight: `${p.data.metrics[0].value}  ${p.data.metrics[0].label}`,
        size: 96,
        accent: p.data.accent,
      } satisfies OgCard,
    })),
  ];
  return cards.map(({ slug, card }) => ({ params: { slug }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg((props as { card: OgCard }).card);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
