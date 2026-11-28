# iCELL

[![CI](https://github.com/taka-ariyaberg/iCELL/actions/workflows/ci.yml/badge.svg)](https://github.com/taka-ariyaberg/iCELL/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.11](https://img.shields.io/badge/python-3.11-blue.svg)](.python-version)
[![Node 20](https://img.shields.io/badge/node-20-blue.svg)](.nvmrc)

**iCELL** is a complete Cell Painting calculator: a planning toolkit for cell seeding and dye preparation on multi-well plates. Given seeding parameters and per-well layouts, it computes per-well dispense volumes, total mastermix recipes, and machine-readable instructions — replacing error-prone manual spreadsheets in the wet-lab planning step.

It runs as a web app (React + FastAPI): interactive plate design in the browser, with the calculations and exports driven by a shared Python engine.

iCELL's per-well metadata export (`iCELL_..._iMETA_<timestamp>.csv`) feeds downstream tools — notably **iMETA** — without a manual reformat step. iMETA's file-naming standard files it as `..._cell_seeding.csv`.

## Why this exists

Planning a multi-well seeding run by hand means juggling cells/well, dye programs, dead volumes, overage, and instrument minimums across hundreds of wells. A 1 µL spreadsheet error becomes a wasted plate. iCELL takes the same parameters, applies them consistently, and produces the dispense plan, the human-readable protocol, and the metadata export needed for downstream analysis — all from one source of truth.

## Quickstart

```bash
git clone https://github.com/taka-ariyaberg/iCELL.git
cd iCELL
bash scripts/start.sh
```

That builds the Docker image, starts the FastAPI app, and opens the web UI.

- Web app: `http://localhost:8080`
- API docs (auto-generated): `http://localhost:8080/docs`

For full setup details, see [Setup](#setup) below.

## Status

The current version is `1.0.0`; later changes are listed under *Unreleased* in the [CHANGELOG](CHANGELOG.md). iCELL is feature-complete and stable. It was developed at Uppsala University.

## Disclaimer

iCELL is research software developed at Uppsala University. It is provided **as is**, without warranty of any kind, express or implied — including but not limited to merchantability, fitness for a particular purpose, and noninfringement. Outputs are computed from the inputs you provide; **always verify dispense volumes, recipes, and instructions before applying them to irreplaceable samples or in regulated workflows**. iCELL is **not** validated for clinical, diagnostic, or therapeutic use. See [LICENSE](LICENSE) for the legal terms.

## Repository Layout

For the full directory map and the rules for "where does X go?", see [docs/repo-structure.md](docs/repo-structure.md). Quick overview:

```text
iCELL/
├── backend/                FastAPI wrapper around the Python engine
│   ├── app.py              App entry point; also serves the built frontend
│   ├── api/routes.py       API endpoints
│   ├── api/schemas.py      Request/response models
│   └── services/           Bridges API to the engine
├── config/                 plate type definitions
├── data/
│   ├── examples/           Reference inputs for common run scenarios
│   ├── input/              Temporary inputs the backend writes for each run (gitignored)
│   └── output/             Generated tables, instructions, and logs (gitignored)
├── docker-compose.yml      Portable web app runtime
├── Dockerfile              Multi-stage image for the web app
├── docs/                   Project documentation (architecture, examples, deps)
├── frontend/               React + TypeScript UI
│   └── src/
│       ├── assets/         Bundled Figtree typeface
│       ├── components/     Reusable cross-page components, grouped by domain
│       │   ├── icons/          AppIcons (line icons) and their licence
│       │   ├── inputs/         NumberInput, ViewModeSwitch
│       │   ├── plate/          PlateVisualization, PlateLegend, InteractionsPopover
│       │   ├── primitives/     Unit, MetricRow, DetailCardHeader, …
│       │   └── protocol/       ProtocolSection, ProtocolDetailCard, types
│       ├── pages/          Page-level components, one subdir per page
│       │   ├── home/           HomePage + animated plate preview
│       │   ├── design/         DesignPage + its panels, modals, hooks and helpers
│       │   └── results/        ResultsPage + ResultsDisplay
│       ├── services/       apiClient
│       ├── store/          Zustand state (plateStore + tests)
│       ├── styles/         Centralized stylesheets
│       └── utils/          Pure-function utilities
│           └── export/         File-export pipeline (CSV/SVG/PNG/download)
├── scripts/start.sh        Start the app (auto-builds on first run)
├── scripts/stop.sh         Stop the app
├── src/icell/              Core calculation engine
├── tests/                  Python tests (engine, backend service, frontend serving)
└── pyproject.toml          Python package metadata
```

## Setup

The supported setup is Docker only.

Requirements:

- A working `docker` installation
- `docker compose` available on the command line

Start iCELL from the repo root:

```bash
bash scripts/start.sh
```

The first time you run it the script builds the Docker image (one-time, ~1–2 minutes), starts the container, waits for the app to respond, and opens the web app in your browser. **Subsequent runs reuse the cached image** and skip the build, so they're much faster. Run with `--build` after pulling code changes you want reflected in the running app:

```bash
bash scripts/start.sh --build      # force a rebuild
bash scripts/start.sh --no-open    # start without opening a browser
```

Open:

- Web app: `http://localhost:8080`

iCELL only accepts connections from the computer it runs on (`127.0.0.1:8080`), so other computers on the network can't reach it. It isn't built for sharing over a network.

To stop iCELL:

```bash
bash scripts/stop.sh
```

The Docker runtime mounts [config](config) and [data](data) from your clone, so inputs and outputs stay on the host machine.

Manual Docker commands, if you want them:

```bash
docker compose up -d --build
docker compose down
```

## Workflow

1. Start iCELL with `bash scripts/start.sh`
2. Open the web app at `http://localhost:8080`
3. On the home page, choose **New Project** — or **Import Files** to run layouts you already have as files (a `config.json` plus layout CSVs)
4. Design your plate in the browser — plate type, cell groups with their cell details (cell line, modification, passage, viability), seeding parameters, and (optionally) dye programs
5. Click **Process**, check the summary, and confirm to run the calculation. Then download the generated tables, instructions, plate figures, and metadata export from the results page

**Outputs** (written to [data/output](data/output), not committed):
- `tables/` — formatted CSV summaries, merged layouts, and `iMETA.csv`
- `instructions/` — human-readable preparation steps and downloadable protocol text
- `logs/` — calculation logs for traceability

Exported artifacts follow the format `iCELL_<base>_<artifact>_<timestamp>.<ext>`, where `<base>` is built from `project.name` and `project.plate_id`:

- `iCELL_ProjectName_PlateID_seeding_summary_2026-05-06-10-30-45.csv`
- `iCELL_ProjectName_PlateID_dye_program_summary_2026-05-06-10-30-45.csv`
- `iCELL_ProjectName_PlateID_iMETA_2026-05-06-10-30-45.csv`
- `iCELL_ProjectName_PlateID_instructions_2026-05-06-10-30-45.txt`

`iMETA.csv` is the per-well metadata export. In a single wide table it includes the software name and version, seeding date, Plate ID, well, user-defined group name, the group's cell details (cell line, modification, passage, viability), seeding density, initial stock and per-well cell suspension concentrations, dispense volumes, dye program assignment, and per-component mastermix additions.

---

## Development Notes

- Calculation logic lives in [src/icell](src/icell) — the shared engine behind the web app.
- API layer is in [backend](backend); UI logic is in [frontend](frontend).
- The design workflow now uses `Plate ID` as the primary project identifier. Legacy `run_name` is still accepted for backward compatibility.
- The results page includes an interactive protocol navigator, direct downloads for instructions and `iMETA.csv`, and figure exports (SVG/PNG) beside each plate viewer.
- Run inputs and generated outputs are gitignored.

## Dependencies

Every runtime dependency — Python interpreter, Node interpreter, Docker base images, every package — is documented in [docs/dependencies.md](docs/dependencies.md). That file is the single source of truth for what we depend on, which version, and why. Update it in the same commit whenever a dependency changes.

Quick reference:

- **Python:** 3.11 (Docker image `python:3.11.10-slim-bookworm`). Production deps in [`backend/requirements.txt`](backend/requirements.txt); transitive lock in [`backend/requirements.lock`](backend/requirements.lock).
- **Node:** 20 for local development and CI ([`.nvmrc`](.nvmrc)); the Docker image builds the frontend with `node:26.13.1-slim`. Deps in [`frontend/package.json`](frontend/package.json); lock in [`frontend/package-lock.json`](frontend/package-lock.json).
- **Pinned interpreters:** [`.python-version`](.python-version), [`.nvmrc`](.nvmrc).
- **Updates:** by hand only — Dependabot is switched off.

## Citing iCELL

If you use iCELL in your research, please cite it. Citation metadata also lives in [`CITATION.cff`](CITATION.cff) (GitHub shows a "Cite this repository" button that uses it).

**BibTeX**

```bibtex
@software{ariyaberg_icell_2026,
  author       = {Ariyaberg, Taka},
  title        = {{iCELL: Cell seeding and dye preparation planning toolkit}},
  year         = {2026},
  version      = {1.0.0},
  url          = {https://github.com/taka-ariyaberg/iCELL},
  organization = {Uppsala University}
}
```

**APA (7th edition)**

> Ariyaberg, T. (2026). *iCELL: Cell seeding and dye preparation planning toolkit* (Version 1.0.0) [Computer software]. Uppsala University. https://github.com/taka-ariyaberg/iCELL

**IEEE / plain text**

> T. Ariyaberg, "iCELL: Cell seeding and dye preparation planning toolkit," Version 1.0.0, Uppsala University, 2026. [Online]. Available: https://github.com/taka-ariyaberg/iCELL

## Reporting Issues

Bug reports and feature ideas: open a [GitHub issue](https://github.com/taka-ariyaberg/iCELL/issues/new/choose) using the provided templates. Security issues — see [SECURITY.md](SECURITY.md) (do not file those publicly).

## Additional Documentation

- [docs/repo-structure.md](docs/repo-structure.md) — canonical directory layout and the rules for adding new files
- [docs/architecture.md](docs/architecture.md) — how the engine, backend, and frontend fit together
- [docs/examples.md](docs/examples.md) — end-to-end worked examples (simple seeding and dye program)
- [docs/dependencies.md](docs/dependencies.md) — every dependency, version, and purpose
- [config/README.md](config/README.md) — config directory and plate type definitions
- [config/plate_type/README.md](config/plate_type/README.md) — defining new plate types
- [frontend/README.md](frontend/README.md) — frontend-specific config (env variables, principles)
- [CHANGELOG.md](CHANGELOG.md) — release notes
