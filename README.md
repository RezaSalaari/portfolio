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

## Contact

- Email: [r3za.salari@gmail.com](mailto:r3za.salari@gmail.com)
- GitHub: [github.com/RezaSalaari](https://github.com/RezaSalaari)
- LinkedIn: [linkedin.com/in/salarireza](https://www.linkedin.com/in/salarireza/)
