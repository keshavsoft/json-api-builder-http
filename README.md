# json-api-builder-http

[![npm version](https://img.shields.io/npm/v/json-api-builder-http)](https://www.npmjs.com/package/json-api-builder-http) [![docs](https://img.shields.io/badge/docs-GitHub%20Pages-0f766e)](https://keshavsoft.github.io/json-api-builder-http/)

Build, hook, verify, edit, and **run Hono JSON APIs** right inside any folder — pure `node:http`, offline CodeMirror 6, AST-backed templates, and a live browser terminal with **zero heavy dependencies**.

## Quick Start

```bash
cd my-api-folder
npx json-api-builder-http
```

Open **http://localhost:3002** in your browser. Override the port with `PORT` or target a different folder with `--dir <path>`.

## The Story (5 Chapters)

Starting a new Hono JSON API usually means copying boilerplate, wiring routes by hand, validating folders, and bouncing between your editor and terminal. **`json-api-builder-http`** turns any folder into a clean 5-chapter workspace:

1. **01 · Boilerplate** — Check which root files exist and scaffold `package.json`, `.env`, `.env.local`, `README.md`, `app.js`, `data/`, `public/`, and `dataStore/` in one click (powered directly by [`json-api-builder-input`](https://github.com/keshavsoft/json-api-builder-input)).
2. **02 · Hooking** — Scan your project for `routes.js` and `end-points.js` files and hook them cleanly into `app.js` using AST rules.
3. **03 · Data & Checks** — Inspect `/data` (`.json`-only), run repo validation rules, and inspect browser `localStorage`.
4. **04 · Studio** — Browse the project tree, create files from AST templates printed by [`estree-printer`](https://github.com/keshavsoft/estree-printer), and edit code in offline CodeMirror 6 with built-in `?` help panels.
5. **05 · Run & Test** — Run `npm install` and `npm run start` directly inside the browser via Node.js `child_process.spawn` + live **Server-Sent Events (SSE)** terminal streaming, with Windows-safe process tree stopping.

## API Overview (`/api/v13`)

| Group | Endpoints | Purpose |
|---|---|---|
| **Core** | `GET /info`, `GET /tree`, `GET /templates` | Server metadata, live directory tree, discovered AST templates |
| **Files & Folders** | `GET /fileRead`, `POST /fileCreate`, `POST /fileDelete`, `POST /folderCreate`, `POST /folderDelete` | Safe file/folder CRUD guarded by `resolveInsideRoot()` |
| **Data & DataStore** | `GET /data`, `POST /dataCreate`, `POST /dataStoreCreate` | `.json`-only `/data` checks and bulk `dataStore/` scaffolding |
| **Starter (Folder-per-Step)** | `GET /starter`, `POST /starter/{packageJson,env,envLocal,readme,app,public,data,dataStore}` | Isolated handlers reading directly from `json-api-builder-input` |
| **Hooking** | `GET /hooking/start/check`, `GET /hooking/end/check` | Discovers hookable `routes.js` and `end-points.js` files |
| **Validation** | `GET /validate` | Runs all 6 mandatory Hono API repo checks |
| **Command Runner** | `GET /runner/status`, `GET /runner/stream`, `POST /runner/{install,start,stop,clear}` | Pure Node.js task runner & live SSE terminal |

## Structure

```text
json-api-builder-http/
├── bin/cli.js                  # CLI entry point calling src/index.js
├── src/
│   ├── index.js                # Root barrel exporting ./v13/
│   ├── v1/ .. v12/             # Preserved backend versions
│   └── v13/                    # Active /api/v13/* folder-per-endpoint backend
├── public/                     # Launchpad + modular self-contained tools
│   ├── index.html              # 5-chapter story home + live project summary
│   ├── boilerPlate/            # Menu + Starter Q&A
│   ├── starter/                # Modular Starter Setup (styles/ + bindings.json + actions/)
│   ├── hooking/                # Hooking menu + start/ & end/
│   ├── checks/                 # Data & Checks menu (data/, validate.html, storage.html)
│   ├── studio/                 # Project Tree + offline CodeMirror 6 Studio
│   └── run/                    # Live SSE browser terminal & command runner
├── archive/                    # Safeguarded frontend & backend snapshots
└── docs/                       # GitHub Pages docs mirroring src/v13/ and public/
```

---

Package on [npm](https://www.npmjs.com/package/json-api-builder-http) · Full docs on [GitHub Pages](https://keshavsoft.github.io/json-api-builder-http/) · Contributing? See the [Developer Guide](./developer.md).
