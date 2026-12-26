import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

export type Project = CollectionEntry<'projects'>;

/** All projects, ordered by their `order` field. */
export async function allProjects(): Promise<Project[]> {
  const list = await getCollection('projects');
  return list.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function featuredProjects(): Promise<Project[]> {
  return (await allProjects()).filter((p) => p.data.featured);
}

const tops = import.meta.glob<{ default: ImageMetadata }>('../assets/plates/*.png', { eager: true });
/** The picture on a project's top plate: its working part, photographed by
    scripts/shoot-plates.mjs, or else its cover. */
export const topOf = (p: Project): ImageMetadata | undefined => tops[`../assets/plates/${p.id}.png`]?.default ?? p.data.cover?.src ?? p.data.phones?.[0].src;

const mix = (hex: string, with_: number, amount: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - amount) + with_ * amount).toString(16).padStart(2, '0')).join('')}`;
/** A project's plate colours, given or made from its accent. */
export const plateOf = (p: Project) => p.data.plate ?? { bg: mix(p.data.accent, 255, 0.72), fg: mix(p.data.accent, 8, 0.82) };
