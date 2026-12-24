# json-api-builder-http

A local **Node.js HTTP CLI & CodeMirror 6 Studio** for building Hono JSON APIs directly in `process.cwd()`, powered by **`json-api-builder-input-templates`** (Single Source of Truth) and **`estree-printer`**.

## Links

- **NPM:** https://www.npmjs.com/package/json-api-builder-http
- **GitHub:** https://github.com/keshavsoft/json-api-builder-http
- **GitHub Pages (Docs):** https://keshavsoft.github.io/json-api-builder-http/
- **Issues:** https://github.com/keshavsoft/json-api-builder-http/issues
- **Local Docs & Guides:**
  - [Developer Guide](./developer.md) (`developer.md`)
  - [Docs Home](./docs/index.html)
  - [Perfect Repo Guide](./docs/perfect-repo.html)
  - [API v10 Reference](./docs/api/v10/index.html)
  - [Package Manifest](./package.json) (`package.json`)
- **Companion Repos & Packages:**
  - Umbrella Input (`templates` + `snippets` + starter files): https://github.com/keshavsoft/json-api-builder-input
  - Templates (`Program` ASTs): https://github.com/keshavsoft/json-api-builder-input-templates
  - Snippets (spliceable statement ASTs): https://github.com/keshavsoft/json-api-builder-input-snippets
  - ESTree Printer (`1.4.2`): https://github.com/keshavsoft/estree-printer
  - AST Studio Browser Extension: https://github.com/keshavsoft/browser-ext-ast-to-js

## The Story

- **One root barrel (`src/index.js`):** `package.json` and `bin/cli.js` point to `src/index.js`, so upgrading `v8` → `v9` → `v10` never touches `package.json`.
- **Generalized target directory (`config.rootDir`):** Defaults to `process.cwd()`, overridable via `--dir <path>`, `TARGET_DIR`, or `createServer({ rootDir })`. Every write is guarded by `resolveInsideRoot()`.
- **Single Source of Truth for templates:** `src/v9/templates/index.js` recursively discovers every ESTree `Program` AST from `json-api-builder-input-templates` and prints it with **`estree-printer`** (clean `};` formatting, no stray `;` lines).
- **Bulk DataStore & JSON-only `/data`:** One click on **`+ DataStore`** creates `<folder>/dataStore/` with every `dataStore/*` template, and creating files inside `/data` enforces `.json`-only files.
- **Modular ID-driven CodeMirror 6 Studio (`public/`):** Lightweight offline CodeMirror 6 bundle (zero Web Workers), 6 small ID-driven CSS files, focused `actions/` modules, `<datalist>` filename hints (`app.js`, `routes.js`, `end-points.js`), explicit `/` (Root) selection, and safe delete buttons. Previous UI snapshots are preserved under `public/v1/`–`public/v4/`.

## Run

```bash
cd my-api-folder
npx json-api-builder-http
# or locally:
npx D:\KeshavSoftRepos\dec\23-1\builder\json-api-builder-http
```

Open **http://localhost:3002** in your browser. Override port with `PORT` or target folder with `--dir <path>`.

## API (`/api/v1`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/info` | Server version, `apiBase`, `rootDir`, templates source metadata |
| `GET` | `/api/v1/tree` | Fresh nested object tree of `config.rootDir` |
| `GET` | `/api/v1/templates` | Lists every discovered template from `json-api-builder-input-templates` |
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
├── src/
│   ├── index.js                # Points to latest version (./v9/)
│   ├── v1/ .. v8/              # Previous versions preserved
│   └── v9/                     # Latest /api/v1/* folder-per-endpoint backend
├── public/
│   ├── index.html              # Latest v5 UI (CodeMirror 6 Studio)
│   ├── styles/                 # Modular ID-driven CSS (base, header, tree, splitter, editor, footer)
│   ├── js/                     # config.js (API_BASE) + modular addListeners/actions/
│   ├── lib/codemirror.js       # Local offline CodeMirror 6 bundle
│   └── v1/ .. v4/              # Previous UI snapshots preserved
└── docs/
    └── index.html              # GitHub Pages landing page
```
