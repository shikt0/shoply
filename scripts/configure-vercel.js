import { readFile, writeFile } from 'node:fs/promises';
const input = process.argv[2];
if (!input)
  throw new Error('Usage: node scripts/configure-vercel.js https://YOUR-SERVICE.onrender.com');
const url = new URL(input);
if (
  url.protocol !== 'https:' ||
  !url.hostname.endsWith('.onrender.com') ||
  url.username ||
  url.password ||
  url.pathname !== '/' ||
  url.search ||
  url.hash
)
  throw new Error('Provide the HTTPS origin of your Render service');
const path = new URL('../vercel.json', import.meta.url);
const config = JSON.parse(await readFile(path, 'utf8'));
config.rewrites = [
  { source: '/api/:path*', destination: `${url.origin}/api/:path*` },
  { source: '/((?!api/).*)', destination: '/index.html' },
];
await writeFile(path, JSON.stringify(config, null, 2) + '\n');
console.log('Configured same-origin /api proxy. Keep VITE_API_URL=/api.');
