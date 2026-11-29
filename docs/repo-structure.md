# Repository structure

Single source of truth for "where does X go?". When adding a new file, find the right directory below — if nothing fits, propose a new one in your PR rather than dumping at the root.

## Top-level layout

```
iCELL/
├── backend/            FastAPI wrapper around the Python engine
├── config/             Plate-type definitions
├── data/
│   ├── examples/       End-to-end runnable scenarios
│   ├── input/          Temporary inputs the backend writes for each run (gitignored)
│   └── output/         Generated CSVs, instructions, logs (gitignored)
├── docs/               Human-facing project documentation
├── frontend/           React + TypeScript + Vite single-page app
├── scripts/            Project-wide shell scripts (start.sh, stop.sh)
├── src/icell/          Python calculation engine — single source of truth
└── tests/              Python tests: engine, backend service, frontend serving (unittest style, run with pytest)
```

Repo-root files are **only** community/release files (LICENSE, README, CITATION, SECURITY, CHANGELOG) plus build descriptors (Dockerfile, .dockerignore, docker-compose.yml, pyproject.toml, .python-version, .nvmrc, .editorconfig, .gitignore, .pre-commit-config.yaml). Everything else lives in a subdirectory.

## `frontend/src/` layout

```
frontend/src/
├── App.tsx             Top-level router
├── main.tsx            Vite entry point
├── assets/             Bundled Figtree typeface (fonts/figtree/, SIL OFL 1.1)
├── components/         Cross-page reusable components
│   ├── icons/          Line icons — AppIcons, plus the icon set's licence
│   ├── inputs/         Generic input controls — NumberInput, ViewModeSwitch
│   ├── plate/          Plate-grid components — PlateVisualization, PlateLegend,
│   │                   InteractionsPopover
│   ├── primitives/     Tiny "define-once" primitives — Unit, MetricRow,
│   │                   DetailCardHeader, PlateNavigationChip, FormattedVolume
│   ├── protocol/       Protocol Navigator components — ProtocolSection,
│   │                   ProtocolDetailCard, protocolTypes
│   └── CSVUploader.tsx Top-level uploader (used only by App)
├── pages/              Page-level components, one subdir per page
│   ├── home/           HomePage + PlatePreview (animated)
│   ├── design/         DesignPage + its panels, modals, hooks, and helpers
│   └── results/        ResultsPage + ResultsDisplay
├── services/           Network layer — apiClient
├── store/              Zustand stores — plateStore + tests
├── styles/             Centralized stylesheets (one .css per major component);
│                       design tokens in tokens.css
└── utils/              Pure-function utilities
    ├── export/         File-export pipeline (CSV, SVG, PNG, download trigger)
    ├── csvExport.ts    Generic CSV row serializer (used in 2+ places)
    ├── importUtils.ts  Uploaded files (Import Files) → frontend session
    ├── protocolInstructions.ts  Parse the engine's instruction text
    ├── wellHoverDetails.ts      Build per-well hover lines (results page)
    └── wellRange.ts             Rectangular well-range helper (results page)
```

### Why these groupings

- **`components/`**: subdirectory only when a domain has 2+ files (`plate/`, `protocol/`, `inputs/`, `primitives/`, and `icons/`, which keeps the icon set's licence next to `AppIcons`). Single-file domains stay at top level (`CSVUploader.tsx`).
- **`pages/`**: every page gets its own directory if it has supporting files, even if just one orchestrator + one component. The page is named after the directory (`pages/design/DesignPage.tsx`, `pages/results/ResultsPage.tsx`).
- **`pages/home/`**: the start page — `HomePage`, the animated `PlatePreview`, and a test.
- **`pages/design/`**: the Design page — orchestrator, 4 panels, 7 modals, 2 shared sub-forms (`AddDyeForm`, `CellDetailsFields`), a shared dye table (`DyeList`), the program-name field with its list of saved programs (`ProgramNameField`), `DownloadActions`, 2 hooks, 3 helper modules (`cellMeta` and `confirmSummary` with their tests, `concentrationUnits`), a test for `DyeAssignmentModal`, and types. Co-located so changes to the page are local to one directory.
- **`pages/results/`**: orchestrator + the `ResultsDisplay` component (only consumer is `ResultsPage`).
- **`utils/export/`**: 8 files that form one pipeline (input CSVs, SVG plate, PNG plate, file download). The 5 remaining utils stay at top level — none are 8+ flat siblings.

### CSS strategy — central, not co-located

Stylesheets live in `frontend/src/styles/`, **not** alongside the `.tsx` files that consume them. Reasoning: most pages share styles (e.g. `.detail-card-header`, `.modal-overlay`, `.form-group`) and inlining one file's CSS makes those cross-references invisible. The roadmap's Phase 11.4 considered CSS Modules co-located per component, but the cross-referencing won out. If a stylesheet is exclusively used by one component, it still lives in `styles/` — keeping the directory uniform is more valuable than the technical co-location win.

Shared design values (colours, type sizes, spacing, corner radii, control heights) are CSS variables in `styles/tokens.css`. The group and dye colours that exported figures also use stay in `styles/tokens.ts`.

## `src/icell/` layout (Python engine)

```
src/icell/
├── __init__.py            Public surface: run_icell, __version__
├── main.py                Engine entry point used by the backend service: run_icell()
├── paths.py               Path constants
├── config/                Config + plate-type loading
├── io/                    CSV readers
├── models/                (reserved)
├── processing/            Calculation: seeding, dye_mastermix, layout_parser, validation
├── reporting/             Output generation: formatted_exports, imeta, instructions, …
└── utils/                 (reserved)
```

`__init__.py` declares `__all__`; the engine entry point `from icell.main import run_icell` is the backend's contract.

## `backend/` layout

```
backend/
├── app.py                 FastAPI app entry point; serves the built frontend
├── api/
│   ├── routes.py          HTTP endpoints
│   └── schemas.py         Pydantic request/response models
└── services/
    └── icell_service.py   Bridge between API schemas and the engine
```

## Adding new files — quick rules

| Adding... | Goes in |
|---|---|
| A new page | `frontend/src/pages/<name>/<Name>Page.tsx` (create the dir even if just one file at first) |
| A page-specific component | `frontend/src/pages/<page>/<Component>.tsx` |
| A reusable component used by 2+ pages | `frontend/src/components/<domain>/<Name>.tsx` |
| A tiny "called many times" primitive | `frontend/src/components/primitives/<Name>.tsx` |
| A page-specific hook | `frontend/src/pages/<page>/use<Name>.ts` |
| A pure data transformation | `frontend/src/utils/<name>.ts` (or `utils/export/` if part of the export pipeline) |
| A new engine algorithm | `src/icell/processing/<name>.py` |
| A new export format | `src/icell/reporting/<name>.py` |
| A backend route | `backend/api/routes.py` (or split if the file is growing past 300 LOC) |
| Documentation | `docs/<name>.md` |