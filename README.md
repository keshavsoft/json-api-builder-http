# json-api-builder-http

[![npm version](https://img.shields.io/npm/v/json-api-builder-http)](https://www.npmjs.com/package/json-api-builder-http) [![docs](https://img.shields.io/badge/docs-GitHub%20Pages-0f766e)](https://keshavsoft.github.io/json-api-builder-http/)

Build **Hono JSON APIs** right inside your folder — launch a local **CodeMirror 6 Studio** with a single command, generate clean code from AST templates, and stay in full control of every file.

## Quick Start

```bash
cd my-api-folder
npx json-api-builder-http
```

Open **http://localhost:3002** in your browser. Override the port with `PORT` or target a different folder with `--dir <path>`.

## The Story

Starting a new Hono JSON API usually means copying boilerplate, wiring routes by hand, and juggling data files. **`json-api-builder-http`** turns any empty folder into a guided studio:

1. **One command, zero setup:** Runs directly on `process.cwd()` using pure `node:http` and an offline CodeMirror 6 bundle (no heavy frameworks or Web Workers).
2. **Real AST-backed templates:** Pulls `Program` ASTs from [`json-api-builder-input`](https://github.com/keshavsoft/json-api-builder-input) ([templates](https://github.com/keshavsoft/json-api-builder-input-templates) & [snippets](https://github.com/keshavsoft/json-api-builder-input-snippets)) and prints crisp JavaScript with [`estree-printer`](https://github.com/keshavsoft/estree-printer).
3. **Built for Hono JSON APIs:** One-click **`+ DataStore`** scaffolding generates `<folder>/dataStore/`, while `/data` stays strictly `.json`-only.
4. **Safe by design:** Every read and write is guarded inside your target directory by `resolveInsideRoot()`, and folder deletion only allows empty folders.

## API (`/api/v1`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/info` | Server version, `apiBase`, `rootDir`, templates source metadata |
| `GET` | `/api/v1/tree` | Fresh nested object tree of `config.rootDir` |
| `GET` | `/api/v1/templates` | Lists discovered templates from `json-api-builder-input-templates` |
| `GET` | `/api/v1/fileRead?path=...` | Reads a file for CodeMirror 6 |
| `POST` | `/api/v1/folderCreate` | Creates a folder (`{ "path": "api/clinics" }`) |
| `POST` | `/api/v1/folderDelete` | Deletes an **empty** folder only (`409` if non-empty) |
| `POST` | `/api/v1/fileCreate` | Creates or saves a file (`{ "path": "...", "template": "..." }` or `content`) |
| `POST` | `/api/v1/fileDelete` | Deletes a file |
| `POST` | `/api/v1/dataStoreCreate` | Bulk-creates `<folder>/dataStore/` from all `dataStore/*` templates |
| `POST` | `/api/v1/dataCreate` | Creates a `.json`-only file inside `/data` (`400` for non-`.json`) |

## Structure

```text
json-api-builder-http/
├── bin/cli.js                  # Calls src/index.js
├── src/                        # Root barrel (src/index.js) + versioned HTTP backends
├── public/                     # Offline CodeMirror 6 Studio (HTML, modular CSS/JS)
└── docs/                       # GitHub Pages documentation
```

---

Looking to contribute? See the [Developer Guide](./developer.md). Full documentation lives on [GitHub Pages](https://keshavsoft.github.io/json-api-builder-http/).
