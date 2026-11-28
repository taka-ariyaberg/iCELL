# iCELL Frontend

React + TypeScript + Vite single-page app that talks to the FastAPI backend: the home page, the interactive plate designer, and the results page. All calculations run in the Python engine (`src/icell/`), reached through the backend.

## Setup

To use iCELL, start the whole app from the repo root:

```bash
bash scripts/start.sh
```

See the top-level [README](../README.md).

For frontend work only, `npm run dev` starts a Vite dev server on `http://localhost:3000`. Point it at a running backend with `VITE_API_URL` (below).

## Where things live

The full directory map is in [`docs/repo-structure.md`](../docs/repo-structure.md). Within `frontend/src/`:

- `pages/` — one subdirectory per page (`home/`, `design/`, `results/`)
- `components/` — domain-grouped reusables (`plate/`, `protocol/`, `inputs/`, `primitives/`, `icons/`)
- `services/apiClient.ts` — single integration point for backend requests
- `store/plateStore.ts` — Zustand store for interactive plate state and undo/redo
- `utils/` — pure helpers, with `utils/export/` for the CSV/SVG/PNG export pipeline
- `styles/` — centralized stylesheets; shared design values (colours, type, sizes, corners) are CSS variables in `styles/tokens.css`
- `assets/fonts/` — the bundled Figtree typeface

## Environment variables

The frontend reads two variables (examples in [`.env.example`](.env.example)):

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | not set | Backend API base URL, e.g. `http://localhost:8080/api` |
| `VITE_API_BASE_URL` | not set | Alias, used when `VITE_API_URL` isn't set |

If neither is set, the app served by iCELL calls its own address plus `/api`. On a dev server (ports 3000–3003 or 5173) it falls back to `http://localhost:8000/api`, the address of a backend started directly with `uvicorn`. The other entries in `.env.example` (`VITE_ENV` and two feature flags) aren't read by the app.

## Development principles

- Calculation logic stays in the Python engine (`src/icell/`) — never duplicated here. (One exception today: a table of plate sizes used for drawing; see [`docs/architecture.md`](../docs/architecture.md#known-exceptions).)
- All backend access goes through `services/apiClient.ts`.
- Interactive plate state lives in the Zustand store, not in prop chains.
- See [`docs/architecture.md`](../docs/architecture.md) for the layered request flow.