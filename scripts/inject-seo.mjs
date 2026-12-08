// Injects the SEO head block (canonical, OG/Twitter cards, icons, JSON-LD)
// into the built index.html, and uses the demo-aware meta description.
// Run after `ng build`:  node scripts/inject-seo.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const indexPath = 'dist/browser/index.html';
const snippet = readFileSync('seo/head-snippet.html', 'utf8').trimEnd();

let html = readFileSync(indexPath, 'utf8');
if (html.includes('<!-- seo:start -->')) {
  console.log('SEO block already present, nothing to do.');
  process.exit(0);
}

const descRe = /<meta name="description" content="[^"]*">/;
if (!descRe.test(html)) throw new Error('description meta tag not found in built index.html');

html = html.replace(descRe, snippet);
writeFileSync(indexPath, html);
console.log('SEO block injected into', indexPath);
