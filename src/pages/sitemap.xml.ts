/** /sitemap.xml — every public page. New projects appear automatically. */
import type { APIRoute } from 'astro';
import { allProjects } from '../lib/projects';

export const GET: APIRoute = async ({ site }) => {
  const projects = await allProjects();
  const today = new Date().toISOString().slice(0, 10);
  const pages = [
    { path: '/', priority: '1.0' },
    { path: '/work/', priority: '0.9' },
    ...projects.map((p) => ({ path: `/work/${p.id}/`, priority: '0.8' })),
    { path: '/about/', priority: '0.7' },
  ];
  const urls = pages
    .map(
      (p) =>
        `  <url><loc>${new URL(p.path, site).href}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
