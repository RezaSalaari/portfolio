import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const decode = (value) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const errors = [];
let passed = 0;
const check = (condition, message) => {
  if (condition) {
    passed += 1;
  } else {
    errors.push(message);
  }
};

const html = read('index.html');
const robots = read('robots.txt');
const sitemap = read('sitemap.xml');
const llms = read('llms.txt');
const vercel = JSON.parse(read('vercel.json'));

const origin = 'https://reza-salari.vercel.app';
const canonical = `${origin}/`;

// Basic document metadata
check(/<html lang="en">/.test(html), 'index.html must declare <html lang="en">');

const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim() ?? '');
check(title.length >= 15 && title.length <= 65, `title length is ${title.length} (expected 15-65)`);

const description = decode(html.match(/<meta name="description" content="([^"]*)">/)?.[1] ?? '');
check(
  description.length >= 50 && description.length <= 160,
  `meta description length is ${description.length} (expected 50-160)`
);

const robotsMeta = html.match(/<meta name="robots" content="([^"]*)">/)?.[1] ?? '';
check(/index/i.test(robotsMeta) && /follow/i.test(robotsMeta), 'meta robots must allow index,follow');

const canonicalHref = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1] ?? '';
check(canonicalHref === canonical, `canonical is "${canonicalHref}" (expected "${canonical}")`);

const ogUrl = html.match(/<meta property="og:url" content="([^"]+)">/)?.[1] ?? '';
check(ogUrl === canonical, `og:url is "${ogUrl}" (expected "${canonical}")`);

const ogImage = html.match(/<meta property="og:image" content="([^"]+)">/)?.[1] ?? '';
check(/^https:\/\//.test(ogImage), `og:image must be absolute, got "${ogImage}"`);
check(/<meta property="og:site_name" content="[^"]+">/.test(html), 'missing og:site_name');
check(/<meta property="og:locale" content="[^"]+">/.test(html), 'missing og:locale');
check(/<meta name="twitter:card" content="[^"]+">/.test(html), 'missing twitter:card');
check(/<meta name="twitter:image" content="https:\/\/[^"]+">/.test(html), 'missing absolute twitter:image');

// Headings and internal links
const h1Count = [...html.matchAll(/<h1\b[^>]*>/g)].length;
check(h1Count === 1, `expected exactly one h1, found ${h1Count}`);

const headingLevels = [...html.matchAll(/<h([1-6])\b[^>]*>/g)].map((match) => Number(match[1]));
let previousLevel = 1;
for (const level of headingLevels) {
  check(level <= previousLevel + 1, `heading jump from h${previousLevel} to h${level}`);
  previousLevel = level;
}

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const hashLinks = new Set([...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]));
for (const target of hashLinks) {
  check(ids.has(target), `broken fragment link #${target}`);
}

const localRefs = new Set(
  [...html.matchAll(/(?:src|href)="((?!https?:|#|mailto:|tel:|data:)[^"]+)"/g)].map((match) => match[1])
);
for (const ref of localRefs) {
  check(existsSync(resolve(root, ref)), `missing local asset: ${ref}`);
}

const blankLinks = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((match) => match[0]);
for (const link of blankLinks) {
  check(/rel="[^"]*noopener/.test(link), `target="_blank" without rel="noopener": ${link.slice(0, 80)}`);
}

const insecureRefs = [...html.matchAll(/(?:src|href)="(http:\/\/[^"]+)"/g)].map((match) => match[1]);
check(insecureRefs.length === 0, `insecure http references: ${insecureRefs.join(', ')}`);

// Structured data
const jsonLdBlocks = [
  ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)
].map((match) => match[1]);
check(jsonLdBlocks.length === 1, `expected one JSON-LD block, found ${jsonLdBlocks.length}`);

let graph = [];
try {
  const data = JSON.parse(jsonLdBlocks[0] ?? '{}');
  graph = data['@graph'] ?? [data];
} catch (error) {
  errors.push(`JSON-LD parse error: ${error.message}`);
}

const nodesByType = new Map();
for (const node of graph) {
  const type = node['@type'];
  check(Boolean(type), 'JSON-LD node without @type');
  check(Boolean(node['@id']), `JSON-LD ${type ?? 'node'} without @id`);
  if (type) nodesByType.set(type, node);
}

for (const type of ['Person', 'WebSite', 'ProfilePage', 'FAQPage']) {
  check(nodesByType.has(type), `JSON-LD missing ${type}`);
}

const nodeIds = graph.map((node) => node['@id']).filter(Boolean);
check(new Set(nodeIds).size === nodeIds.length, 'JSON-LD contains duplicate @id values');

const person = nodesByType.get('Person');
if (person) {
  check(person.url === canonical, `Person.url is "${person.url}" (expected "${canonical}")`);
  check(/^https:\/\//.test(person.image ?? ''), 'Person.image must be absolute');
  check(Array.isArray(person.sameAs) && person.sameAs.length >= 2, 'Person.sameAs should list GitHub and LinkedIn');
}

const faq = nodesByType.get('FAQPage');
if (faq) {
  const visibleText = decode(
    html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
  );
  const questions = Array.isArray(faq.mainEntity) ? faq.mainEntity : [];
  check(questions.length >= 4, `FAQPage has ${questions.length} questions (expected at least 4)`);
  for (const question of questions) {
    const answer = question.acceptedAnswer?.text ?? '';
    check(visibleText.includes(question.name), `FAQ question is not visible on the page: ${question.name}`);
    check(
      visibleText.includes(answer.replace(/\s+/g, ' ').slice(0, 40)),
      `FAQ answer is not visible on the page: ${question.name}`
    );
  }
}

// robots.txt
check(/User-agent:\s*\*\s*\r?\nAllow:\s*\//i.test(robots), 'robots.txt must allow the wildcard group');
for (const bot of [
  'Googlebot',
  'Google-Extended',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User'
]) {
  check(new RegExp(`User-agent:\\s*${bot}\\b`, 'i').test(robots), `robots.txt is missing ${bot}`);
}
check(robots.includes(`Sitemap: ${canonical}sitemap.xml`), 'robots.txt is missing the canonical sitemap URL');

// sitemap.xml
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
check(locs.length === 1 && locs[0] === canonical, `sitemap should list exactly "${canonical}", got ${locs.join(', ')}`);
check(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sitemap), 'sitemap lastmod must use YYYY-MM-DD');

// llms.txt
check(llms.startsWith('# '), 'llms.txt must start with an H1');
check(/\n> .+/.test(llms), 'llms.txt must contain a summary blockquote');
check(llms.includes(canonical), 'llms.txt must link to the canonical URL');

// Cross-file origin consistency
for (const [name, content] of [
  ['robots.txt', robots],
  ['sitemap.xml', sitemap],
  ['llms.txt', llms]
]) {
  check(content.includes(origin), `${name} does not use the canonical origin ${origin}`);
}

// Security headers and canonical redirect in vercel.json
check(
  Array.isArray(vercel.redirects) &&
    vercel.redirects.some(
      (redirect) =>
        redirect.source === '/index.html' && redirect.destination === '/' && redirect.permanent === true
    ),
  'vercel.json must permanently redirect /index.html to /'
);

const globalHeaders = Object.fromEntries(
  (vercel.headers?.find((entry) => entry.source === '/(.*)')?.headers ?? []).map((header) => [
    header.key,
    header.value
  ])
);
for (const header of [
  'Content-Security-Policy',
  'X-Content-Type-Options',
  'Referrer-Policy',
  'Permissions-Policy',
  'X-Frame-Options'
]) {
  check(Boolean(globalHeaders[header]), `vercel.json is missing ${header}`);
}

const csp = globalHeaders['Content-Security-Policy'] ?? '';
check(!csp.includes("'unsafe-eval'"), 'CSP must not contain unsafe-eval');
check(!/script-src[^;]*\*/.test(csp), 'CSP script-src must not use a wildcard');

const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
check(inlineScripts.length === 1, `expected one inline head script, found ${inlineScripts.length}`);
if (inlineScripts.length === 1) {
  const hash = `sha256-${createHash('sha256').update(inlineScripts[0]).digest('base64')}`;
  check(csp.includes(`'${hash}'`), `CSP hash does not match the inline script; expected '${hash}'`);
}

if (errors.length > 0) {
  console.error(`SEO/AEO audit failed: ${errors.length} error(s), ${passed} check(s) passed.`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`SEO/AEO audit passed: ${passed} check(s).`);
