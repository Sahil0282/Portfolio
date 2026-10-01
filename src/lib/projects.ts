import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** All projects, ordered by their `order` field. */
export async function allProjects(): Promise<Project[]> {
  const list = await getCollection('projects');
  return list.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function featuredProjects(): Promise<Project[]> {
  return (await allProjects()).filter((p) => p.data.featured);
}
