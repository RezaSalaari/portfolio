import { appendFileSync } from 'node:fs';

const url = process.env.SITE_URL || 'https://reza-salari.vercel.app/';

const required = [
  ['strict-transport-security', /max-age=\d{6,}/i],
  ['content-security-policy', /default-src/i],
  ['x-content-type-options', /^nosniff$/i],
  ['referrer-policy', /strict-origin-when-cross-origin|no-referrer/i],
  ['permissions-policy', /camera=\(\)/i],
  ['x-frame-options', /^DENY$/i]
];

const rows = [];

let response;
try {
  response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': 'reza-portfolio-header-check/1.0' }
  });
} catch (error) {
  rows.push(`| Fetch | FAILED: ${error.message} |`);
  const table = ['| Check | Value |', '| --- | --- |', ...rows].join('\n');
  console.log(table);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`);
  process.exit(0);
}

rows.push(`| URL | ${url} |`);
rows.push(`| Status | ${response.status} |`);

if (response.status !== 200) {
  rows.push('| Note | Deployment is not reachable; header checks skipped. |');
} else {
  for (const [name, pattern] of required) {
    const value = response.headers.get(name);
    if (!value) {
      rows.push(`| ${name} | missing |`);
    } else if (!pattern.test(value)) {
      rows.push(`| ${name} | unexpected: ${value.slice(0, 120)} |`);
    } else {
      rows.push(`| ${name} | ok |`);
    }
  }
}

const table = ['| Check | Value |', '| --- | --- |', ...rows].join('\n');
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`);
