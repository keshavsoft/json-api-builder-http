# Developer Guide

## Quick Links

- **README:** [README.md](./README.md)
- **NPM Package:** https://www.npmjs.com/package/json-api-builder-http ([package.json](./package.json))
- **Docs (GitHub Pages):** https://keshavsoft.github.io/json-api-builder-http/ ([docs/index.html](./docs/index.html))
- **Perfect Repo Guide:** [docs/perfect-repo.html](./docs/perfect-repo.html)
- **API v10 Reference:** [docs/api/v10/index.html](./docs/api/v10/index.html)
- **GitHub Repository:** https://github.com/keshavsoft/json-api-builder-http

## Local Development & Testing

1. **Link the local `input` repo (when testing unpublished `json-api-builder-input` changes):**
   In `package.json`, point `"json-api-builder-input"` to `"file:../../input/json-api-builder-input"` and run `npm install`.

2. **Link the CLI globally to test in another folder (e.g., `test1`):**
   ```pwsh
   # Inside builder/json-api-builder-http
   npm link

   # Inside test1
   npm link json-api-builder-http
   npx json-api-builder-http
   ```

3. **Restart on backend changes:**
   Node.js does not hot-reload backend files. Press `Ctrl+C` and re-run `npx json-api-builder-http` after editing `src/`.

## Where to Hook Backend Endpoints

- **API Base:** Configured in `src/v11/config.js` (`config.apiBase`, currently `"/api/v11"`).
- **Route Registration:** Add new route handlers in `src/v11/api/routes.js` inside `handleApi(req, res, url)`.
- **Handler Structure:** Each endpoint lives in its own folder under `src/v11/api/<feature>/<subroute>/<action>/index.js` (e.g. `src/v11/api/hooking/start/check/index.js`).

## Where the Frontend Connects

- Static UI files live in `public/` (e.g., `public/hooking/start/index.html` and its JS).
- Update the frontend's API base / endpoint URLs to match `config.apiBase` (`/api/v11/...`) so UI requests hit the active backend routes.
