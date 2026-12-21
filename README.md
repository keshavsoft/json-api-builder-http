# json-api-builder-http

Zero-dependency HTTP server CLI (`node:http`, `node:fs`, `node:path`) for incrementally building Hono JSON APIs directly in `process.cwd()`.

## Run

```bash
node ./bin/cli.js
# or after publishing:
npx json-api-builder-http
```

Runs on `http://localhost:3002` by default (override with `PORT`).

## Endpoints

### Inspect
- `GET /api/info`
- `GET /api/tree`
- `GET /api/file?path=...`
- `POST /api/folder`

### Create
- `POST /api/create/package` — `{ "name": "my-hono-api" }`
- `POST /api/create/app` — `{ "flavor": "simple" | "sendInput" }`
- `POST /api/create/routes` — `{ "folder": "api" }`
- `POST /api/create/endpoints` — `{ "folder": "api", "flavor": "simple" | "sendInput" }`

### Alter / Hook
- `POST /api/alter/app/hook` — `{ "folder": "api", "file": "routes" | "endpoints", "flavor": "simple" | "sendInput" }`
- `POST /api/alter/routes/hook` — `{ "target": "api/routes.js", "folder": "v1", "file": "routes" | "endpoints", "flavor": "simple" | "sendInput" }`
- `POST /api/alter/endpoints/crud` — `{ "target": "api/endPoints.js", "operation": "create" | "read" | "update" | "delete", "prefix": "" }`

## Test with REST Client

Open any `.http` file inside `samples/` in VS Code with the REST Client extension and run requests step by step.
# json-api-builder-http
