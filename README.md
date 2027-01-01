# SankalpKit — Resolutions That Survive February

A calm New Year system in one self-contained page: pick **three** sankalps (promises with a reason), run them in **90-day sprints**, tick a **tiny daily step**, and do a **5-minute Sunday review**.

**Live:** https://abhiramunni.github.io/sankalpkit/

## Why it works
Most resolutions fail from too many goals, too-big steps and no weekly check-in. SankalpKit fixes all three:
- **Only three sankalps** — each with a why, a measurable target, a weekly action, a daily 10-minute step and an if–then rescue plan.
- **Year compass** — four quarters with different jobs: Foundation, Momentum, The Dip, Harvest.
- **90-day sprint** — 12 week cards from Foundation to Measure & Celebrate; days 85–90 are for measuring.
- **Tiny step today** — tick each sankalp you touched, log minutes, watch the streak and last-14-days dots. Rule: never miss twice.
- **Sunday review** — score 1–5, one win, one lesson, one change. Average score tracked.
- **8 templates** (sleep, safety fund, projects, Kannada, family, drawing, calm, kindness) that fill the form.
- **6 guides** for wobbly weeks, copy-summary, remove-samples and two-tap erase.

## Design
Warm editorial palette (ivory paper, espresso ink, bronze/amber/terracotta), Fraunces + Inter, cinematic compass intro with tap-to-skip (quick on return visits), Ken Burns AI-generated photography, circular year-compass layout, plain-language helpers throughout, fully responsive, reduced-motion respected.

## Tech
Single `index.html`, no backend, no sign-up. Data lives only in `localStorage` (`sankalpkit_v1`). Two AI-generated photos (`sankalpkit-hero.webp`, `sankalpkit-flatlay.webp`) with graceful fallbacks.

## QA
`qa-test.js` — 61 headless jsdom assertions (intro/coach, year math, compass, 3-goal limit, edit/delete, templates, sprint dates, streak, minutes, reviews, guides, erase), `node --check` clean, zero uncaught JS errors, no pictographic emoji.
Hand-checked: 2027 has 365 days; a sprint starting 1 Jan 2027 ends 31 Mar 2027 (31+28+31 = 90 days inclusive); 2 of 12 weeks ticked = 17%.

## Run locally
Open `index.html` in any browser, or serve the folder: `python3 -m http.server`.
