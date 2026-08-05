import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const url = process.argv[2] || 'http://localhost:3000';
const outDir = process.argv[3] || './screenshots';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

async function findExecutable() {
  const { existsSync } = await import('node:fs');
  for (const p of CHROME_CANDIDATES) {
    if (existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge executable found');
}

await mkdir(outDir, { recursive: true });

const executablePath = await findExecutable();
const browser = await chromium.launch({ executablePath });

const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

for (const [name, viewport] of Object.entries(viewports)) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', (err) => errors.push(String(err)));

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });

  console.log(`[${name}] screenshot saved -> ${outDir}/${name}.png`);
  if (errors.length) {
    console.log(`[${name}] console errors:`, errors);
  } else {
    console.log(`[${name}] no console errors`);
  }
  await page.close();
}

await browser.close();
