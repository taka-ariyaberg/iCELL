# iCELL architecture

A high-level map of how iCELL's pieces fit together. Read this first if you're trying to understand where a behavior lives.

## One engine behind the web app

```
                       ┌──────────────────────────────────────┐
                       │   src/icell/   (Python engine)       │
                       │                                      │
                       │   config/  →  loader.py              │
                       │   processing/  → seeding, dyes       │
                       │   reporting/   → CSVs, instructions  │
                       │   main.py  → run_icell()             │
                       └──────────────────────────────────────┘
                                              ▲
                                              │
                                  ┌─────────────────────────┐
                                  │   backend/  (FastAPI)   │
                                  │                         │
                                  │   api/routes.py         │
                                  │   api/schemas.py        │
                                  │   services/icell_*.py   │
                                  └─────────────────────────┘
                                              ▲
                                              │
                                  ┌──────────────────────────────┐
                                  │   frontend/  (React)         │
                                  │                              │
                                  │   pages/design/DesignPage    │
                                  │   pages/results/ResultsPage  │
                                  │   services/apiClient.ts      │
                                  │   store/plateStore.ts        │
                                  └──────────────────────────────┘
                                              ▲
                                              │
                                     user's browser
```

**Single source of truth:** all calculation logic lives in `src/icell/`. The FastAPI backend calls into it. Adding or fixing a calculation means editing one file under `src/icell/processing/` or `src/icell/reporting/`; the change flows through to the web app.

## Layer responsibilities

| Layer | Lives in | Responsibility |
|---|---|---|
| **Engine** | `src/icell/` | Pure calculation. Reads config + CSV inputs; produces in-memory tables and writes output files. No web concerns. |
| **Backend** | `backend/` | FastAPI app. Translates browser-shaped requests into engine-shaped calls, and serves the built frontend. Exposes `/api/health`, `/api/run`, `/api/upload-csv`. |
| **Frontend** | `frontend/` | React + TypeScript single-page app. Uses Zustand for state, axios for API calls. Vite builds it; the production build is copied into the Docker image and served by the backend. |

## How it runs

One Docker container runs everything: `uvicorn` serves the API under `/api` and the built frontend from the same address. Inside the container the app listens on port 8000; `docker-compose.yml` publishes it only on this computer, as `http://localhost:8080` (`127.0.0.1:8080`). `config/` and `data/` are mounted from the host, so plate types, inputs, and outputs stay in your clone.

## Request flow — Web UI

1. The user starts on the home page (`frontend/src/pages/home/HomePage.tsx`), chooses **New Project**, and edits the plate in `frontend/src/pages/design/DesignPage.tsx`. State lives in `frontend/src/store/plateStore.ts` (Zustand).
2. Clicking **Process** opens a confirmation summary; confirming calls `apiClient.runCalculation(...)` (`frontend/src/services/apiClient.ts`) through the `handleProcess` handler in `frontend/src/App.tsx`. Only when the run succeeds does App save its layout (`frontend/src/utils/runSnapshot.ts`), which the Results page draws and builds its downloads from.
3. The request hits `POST /api/run` (`backend/api/routes.py`). Pydantic models (`backend/api/schemas.py`) validate the payload.
4. The route calls `backend/services/icell_service.py`, which translates the schema-shaped input into the config dict shape the engine expects, writes it and the layout CSVs to `data/input/` (`temp_config.json`, `temp_cell_layout.csv`, and the dye files when dyes are used), and calls `run_icell()` from `src/icell/main.py`.
5. The engine produces the seeding summary, dye summary, iMETA rows, formatted summary, and instructions. The service serializes them into JSON-safe records and returns them.
6. The frontend receives the response, stores it, and renders `pages/results/ResultsPage.tsx` plus the `components/protocol/ProtocolSection.tsx` navigator.

## Request flow — Import Files

**Import Files** opens the uploader (`frontend/src/components/CSVUploader.tsx`), which sends a `config.json` plus `cell_layout.csv` — and optionally `dye_layout.csv` and `meta_dye.csv` — to `POST /api/upload-csv`. The route fills in missing config fields, works out the plate type (from the config's `plate_type`, else from the plate's row and column counts, else 384-well; a `rows,cols` size becomes its `custom_<rows>x<cols>` plate file, as on `/api/run`), and runs the engine the same way.

## Outputs

Engine outputs land in `data/output/`:

```
data/output/
├── tables/
│   ├── iCELL_<project>_<plate-id>_merged_layout_<timestamp>.csv
│   ├── iCELL_<project>_<plate-id>_seeded_layout_<timestamp>.csv
│   ├── iCELL_<project>_<plate-id>_seeding_summary_<timestamp>.csv
│   ├── iCELL_<project>_<plate-id>_dye_program_summary_<timestamp>.csv   (runs with dyes)
│   ├── iCELL_<project>_<plate-id>_dye_recipe_<timestamp>.csv            (runs with dyes)
│   └── iCELL_<project>_<plate-id>_iMETA_<timestamp>.csv
├── instructions/
│   └── iCELL_<project>_<plate-id>_instructions_<timestamp>.txt
└── logs/
    └── iCELL_<project>_<plate-id>_run_log_<timestamp>.txt
```

Filenames use the format `iCELL_<base>_<artifact>_<timestamp>.<ext>`, built by `src/icell/reporting/file_names.py`. The `iCELL_..._iMETA_<timestamp>.csv` file is a public contract consumed by **iMETA** downstream (iMETA's file-naming standard files it as `..._cell_seeding.csv`) — do not change its name or columns without a coordinated migration.

## Configuration

| File | Purpose | Reference |
|---|---|---|
| `config/plate_type/*.json` | Plate dimension definitions | [`config/plate_type/README.md`](../config/plate_type/README.md) |
| `config/plate_type/custom_<rows>x<cols>.json` | Written by the backend when a run uses a custom plate size | — |
| `data/input/temp_config.json` | The run's engine config, written by the backend for each run | — |
| `data/input/temp_cell_layout.csv` | Per-well cell density matrix | — |
| `data/input/temp_dye_layout.csv` | Per-well dye program assignment matrix (runs with dyes) | — |
| `data/input/temp_meta_dye.csv` | Dye program → component recipes (runs with dyes) | — |

Per-run parameters (plate type, seeding mode, volumes) come from the web app and are translated into the engine's config shape by `backend/services/icell_service.py`.

## Why the layering matters

iCELL deliberately keeps calculation logic out of the web/UI layer. That means:

- A bug fix in seeding math is one PR that benefits the whole app.
- The backend adapts shapes and routes I/O; it doesn't reimplement calculations.
- Tests target `src/icell/` directly without spinning up FastAPI.

If you find yourself writing calculation logic in `backend/` or `frontend/`, that's a smell — it belongs in the engine.

## Known exceptions

A few plate facts live outside the engine today:

- The frontend keeps its own table of plate sizes, used to draw plates and expand well ranges (`frontend/src/utils/wellRange.ts`, `frontend/src/utils/export/plateLayout.ts`, `frontend/src/store/plateStore.ts`, `frontend/src/components/plate/PlateVisualization.tsx`). The engine's copy is `config/plate_type/`.
- The backend writes the plate-type file for custom sizes and works out the plate type of uploaded files (`_ensure_custom_plate_type` in `backend/services/icell_service.py`, `_infer_plate_type` in `backend/api/routes.py`).
- Row names: the frontend builds and reads them with its own helper (`frontend/src/utils/wellNames.ts`: A–Z, then AA, AB, …) instead of reading the engine's plate files; the scheme is the same, so a 1536-well plate runs A–AF everywhere.