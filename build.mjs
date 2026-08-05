import { readFile, writeFile, mkdir } from 'node:fs/promises';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY.\n' +
    'Local dev: node --env-file=.env.local build.mjs\n' +
    'Vercel: set them in Project Settings -> Environment Variables.'
  );
  process.exit(1);
}

let html = await readFile('./index.html', 'utf-8');
html = html
  .replaceAll('__SUPABASE_URL__', SUPABASE_URL)
  .replaceAll('__SUPABASE_ANON_KEY__', SUPABASE_ANON_KEY);

await mkdir('./dist', { recursive: true });
await writeFile('./dist/index.html', html, 'utf-8');
console.log('Built dist/index.html');
