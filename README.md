# SpeakCircle

Interactive English speaking practice wheel for IELTS Speaking and foreign scholarship interviews.

## Features

- **275 curated speaking topics** across 10 categories (famous personalities, scientific phenomena, history, psychology, mysteries, philosophy and mythology, inventions and future, environment and global issues, debate, and IELTS storytelling).
- **Shared 20-slice round draw**: randomly selects 20 topics from the 275-topic bank before each round; all participants draw unique topics from those 20.
- **1 to 8 participants**: starts with 1 participant and lets you add or remove up to 8 participants with locally persisted names.
- **20:00 shared preparation timer** plus **configurable per-minute stage timers** (`1–30` min, defaulting to `5 min`) with toggleable synthesized Web Audio wheel ticks and chimes.
- **Offline peer evaluation**: zero backend, accounts, or scoring forms.

## Development

```bash
npm install
npm run dev
```

## Test & Build

```bash
npm test
npm run build
```

Deploy the static `dist/` output to Cloudflare Pages, Vercel, Netlify, or GitHub Pages.
