# Reza Salari — Portfolio

Personal portfolio for **Reza Salari**, a senior backend developer focused on Node.js / NestJS, financial platforms and distributed systems.

The site is a fast, dependency-free static build: one HTML file, one stylesheet and one small JavaScript file. No frameworks, no build step.

## Highlights

- **Hero** — positioning, portrait, quick facts and impact numbers (5+ years, 4M users, ~1,000 active users, 30% faster diagnosis).
- **What I bring** — four backend engineering pillars: financial correctness, architecture, Web3 and observability.
- **Experience** — full work history from ZeroX and Part Software Group through Menno, diagon_app, Dailevent and Hampa, plus education.
- **Selected projects** — Scam Finder and Virus, each with an interactive-style architecture diagram (CSS/SVG, no images).
- **Technical toolkit** — languages, frameworks, data, architecture, DevOps, observability, security and blockchain.
- **Contact** — direct email/phone links, copy-to-clipboard and a validated contact form that opens the visitor's email app.

## Files

```text
index.html                  Page structure, content and inline SVG icon sprite
styles.css                  Design system, layout, animations and responsive rules
script.js                   Navigation, scroll reveal, counters, menu, copy email, contact form
favicon.svg                 Brand favicon
assets/
  reza-salari.jpg           Portrait used in the hero
  Reza-Salari-Resume.pdf    Downloadable one-page résumé
```

## Run locally

Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
python -m http.server 8080
# then open http://localhost:8080
```

## Editing content

- All copy lives in `index.html`; each major section is marked with an HTML comment.
- Contact links, social URLs and the mailto used by the form are in `index.html` / `script.js`.
- To swap the résumé, replace `assets/Reza-Salari-Resume.pdf` and the portrait in `assets/reza-salari.jpg`.

## Accessibility & performance notes

- Semantic landmarks, skip link, keyboard-focus styles and labelled form fields.
- Respects `prefers-reduced-motion` for all animation, marquee and reveal effects.
- No external JavaScript libraries; fonts load from Google Fonts with system fallbacks.
- The only image is the local portrait, preloaded for fast first paint.

## Canonical URL and deployment

- Canonical origin: `https://reza-salari.vercel.app/`.
- If the domain changes, update `index.html` (canonical, Open Graph, JSON-LD), `robots.txt`, `sitemap.xml`, `llms.txt` and `vercel.json`.
- The repository homepage points to Vercel. If Vercel is the host, `vercel.json` adds the security headers and redirects `/index.html` to `/`; GitHub Pages cannot set custom response headers.
- The live URL must return `200` before the sitemap is submitted to search engines.

## SEO, GEO and AEO

- `robots.txt` — explicit groups for search agents (Googlebot, OAI-SearchBot, Claude-SearchBot, PerplexityBot), user-initiated fetches (ChatGPT-User, Claude-User, Perplexity-User) and training agents (Google-Extended, GPTBot, ClaudeBot). All are allowed by default; change the training groups to `Disallow: /` to opt out of training.
- `sitemap.xml` — one canonical URL; fragment links are not separate pages.
- `llms.txt` — a curated index for LLM agents. The format is a proposal, not a web standard; adoption varies.
- JSON-LD in `index.html` — `Person`, `WebSite`, `ProfilePage` and `FAQPage` linked by stable `@id` values.
- The FAQ is visible page content. Google's FAQ rich results are limited to authoritative government and health sites, so the markup is for entity understanding and AI answers, not a guaranteed rich result.

## Local checks

```bash
node scripts/seo-audit.mjs
node scripts/check-headers.mjs
```

## Security automation

- `.github/workflows/security.yml` — CodeQL for JavaScript/TypeScript, dependency review on pull requests, and a passive security-header check on a schedule.
- `.github/workflows/seo.yml` — static SEO/AEO regression audit on pushes and pull requests.
- `.github/dependabot.yml` — weekly GitHub Actions updates.
- Repository settings still need to be enabled manually: secret scanning, push protection, Dependabot alerts, CodeQL default setup disabled (the advanced workflow is used instead), and branch protection for `main`.

## Contact

- Email: [r3za.salari@gmail.com](mailto:r3za.salari@gmail.com)
- GitHub: [github.com/RezaSalaari](https://github.com/RezaSalaari)
- LinkedIn: [linkedin.com/in/salarireza](https://www.linkedin.com/in/salarireza/)
