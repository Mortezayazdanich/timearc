# TimeArc ⏱

A circular time tracking web app with a clock-face interface. Track time across projects and tasks, visualised as arcs on a 12-hour clock.

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

## Features

- **Circular clock interface** — sessions appear as colored arcs on a 12-hour clock face
- **Projects & tasks** — organise work into projects with multiple tasks each
- **Timer controls** — start, pause, resume, stop, switch task
- **Rolling 7-day history** — sessions older than 7 days are automatically pruned
- **Persistent state** — timer and data survive page refresh (localStorage via Zustand persist)
- **Responsive** — works on mobile, tablet, and desktop
- **Dark theme** — polished dark UI

## Pages

| Route | Description |
|---|---|
| `/` | Clock face + timer controls |
| `/history` | 7-day session log with per-project breakdown |
| `/projects` | Manage projects and tasks |

## Tech stack

- **React 18** + TypeScript
- **Zustand** (state + localStorage persistence)
- **React Router v6**
- **Vite** (build)
- **CSS Modules** (scoped styles)
- **Google Fonts** — Syne + DM Mono

## Build for production

```bash
npm run build
# Output in ./dist — deploy to Vercel, Netlify, Cloudflare Pages, etc.
```

## Project structure

```
src/
├── components/
│   ├── ClockFace/       # SVG clock with arc rendering
│   ├── TimerControls/   # Start / Pause / Stop / Switch buttons
│   ├── ProjectPicker/   # Project + task selection chips
│   ├── SessionHistory/  # 7-day log and per-project bars
│   └── Layout/          # Shell, nav, footer stats
├── hooks/
│   └── useTimer.ts      # RAF loop + tab-sync
├── lib/
│   ├── arcGeometry.ts   # Arc math, time→angle, formatters
│   └── seedData.ts      # Demo projects/tasks/sessions
├── pages/
│   ├── HomePage.tsx
│   ├── HistoryPage.tsx
│   └── ProjectsPage.tsx
├── store/
│   └── timerStore.ts    # Zustand store (all state + actions)
└── types.ts             # Shared TypeScript types
```

## Timer behaviour

- Only one timer can run at a time
- Pausing records a `pauseInterval`; duration is computed by subtracting all pause time from wall-clock elapsed
- Switching task stops the current session (saves it) and starts a new one
- Sessions are pruned on stop if older than 7 days
- Timer state is persisted to `localStorage` — refreshing the page restores the active timer

## Extending

**Add a backend:** Replace the Zustand seed data with API calls using TanStack Query. The store actions (`startTimer`, `stopTimer`, etc.) are the natural integration points.

**Add auth:** Wrap the router in an auth guard; sessions become per-user.

**Real-time sync:** Add a WebSocket or Server-Sent Events connection; broadcast timer events to all open tabs.
