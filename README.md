# QuantDesk

A study and research workspace for learning quantitative trading: a 32-week planner, a guided path, a Python classroom, assessments, mastery tracking and paper trading.

Built with Next.js (App Router), React and TypeScript.

## Run it

Needs Node.js 22.18 or newer.

```sh
npm ci
npm run dev     # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build, then serve it on port 5173 |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint, with warnings treated as errors |
| `npm test` | Unit tests |

## Deploy

Import the repository in Vercel or Netlify. Both detect Next.js. No environment variables, database or build settings are needed.

## Where data lives

Everything is saved in the browser under the `quantdesk_state_v2` key in local storage. There is no account and no sync. Data belongs to one browser and one address, so `localhost` and a deployed site hold separate workspaces. Use **Settings → Export workspace** to keep a backup or move it, and **Import workspace** to restore it.

`/api/market` is the only server route. It fetches public prices from Yahoo Finance and Coinbase.

## Layout

- `app/page.tsx`: shell, navigation and tracker views
- `app/tokens.css`: colours, type, spacing and radii used by every stylesheet
- `app/ui.tsx`: shared tabs and empty states
- `lib/quantdesk/`: storage, learner profile, curriculum and glossary
- `tests/`: unit tests
