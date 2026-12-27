// Puts one of your hosted projects under a path of this site, or takes it away.
//
//   node scripts/route-project.mjs my-app https://my-app.vercel.app
//   node scripts/route-project.mjs my-app --remove
//
// It only edits vercel.json. The project itself has to serve its files under the
// same path: see docs/PROJECT-URLS.md.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const [path, target] = process.argv.slice(2);
const stop = (why) => {
  console.error(why);
  process.exit(1);
};
if (!path || !target) stop('Use: node scripts/route-project.mjs <path> <https://its-address>  (or --remove)');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(path)) stop(`"${path}" should be lowercase words joined by hyphens, like my-app.`);

// Names this site uses itself.
const pages = readdirSync('src/pages').map((f) => f.replace(/\.(astro|xml\.ts|txt\.ts|ts)$/, ''));
const own = new Set([...pages, ...(existsSync('public') ? readdirSync('public') : []), '_astro', 'api', 'og', 'index']);
if (own.has(path)) stop(`/${path} already belongs to the portfolio. Pick another path.`);

const file = 'vercel.json';
const config = JSON.parse(readFileSync(file, 'utf8'));
const mine = (r) => r.source.split('/')[1] === path;
config.rewrites = (config.rewrites ?? []).filter((r) => !mine(r));
config.headers = (config.headers ?? []).filter((r) => !mine(r));

if (target !== '--remove') {
  let origin;
  try {
    origin = new URL(target);
  } catch {
    stop(`"${target}" is not an address.`);
  }
  if (origin.protocol !== 'https:') stop('The address has to start with https://');
  config.rewrites.push(
    { source: `/${path}`, destination: `${origin.origin}/${path}` },
    // (.*) and not :path*, which Vercel doesn't match when only a slash follows.
    { source: `/${path}/(.*)`, destination: `${origin.origin}/${path}/$1` },
  );
  // Always ask the project itself, so a new deploy of it shows at once.
  config.headers.push({ source: `/${path}/(.*)`, headers: [{ key: 'x-vercel-enable-rewrite-caching', value: '0' }] });
}
writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
console.log(target === '--remove' ? `/${path} removed.` : `/${path} now goes to ${target}. Test it on a preview before merging.`);
