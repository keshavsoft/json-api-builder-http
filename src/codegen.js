import fs from "node:fs";
import path from "node:path";
import { ensureFolder } from "./fs.js";

const CRUD_METHODS = {
    create: "post",
    read: "get",
    update: "put",
    delete: "delete"
};

export function toLocalName(segment, suffix) {
    const clean = String(segment || "api").replace(/[^a-zA-Z0-9_$]/g, "");
    return `${clean || "api"}${suffix}`;
}

export function buildPackageJson(name = "hono-api") {
    return JSON.stringify({
        name,
        version: "1.0.0",
        type: "module",
        scripts: {
            start: "node app.js"
        },
        dependencies: {
            "@hono/node-server": "^1.13.0",
            hono: "^4.6.0"
        }
    }, null, 2) + "\n";
}

export function buildAppJs(flavor = "simple") {
    if (flavor === "sendInput") {
        return `import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import JsonFileStore from "json-file-operations-store";

const dataStore = new JsonFileStore({
  dataRoot: "./data"
});

const input = {
  dataRoot: "./data",
  dataStore
};

const app = new Hono();

app.use("/*", serveStatic({
  root: "./public"
}));

const port = Number(process.env.PORT || 3001);

serve({
  fetch: app.fetch,
  port
}, () => {
  console.log("Server running on http://localhost:" + port);
});

export default app;
`;
    }

    return `import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";

const app = new Hono();

app.use("/*", serveStatic({
  root: "./public"
}));

const port = Number(process.env.PORT || 3001);

serve({
  fetch: app.fetch,
  port
}, () => {
  console.log("Server running on http://localhost:" + port);
});

export default app;
`;
}

export function buildRoutesJs() {
    return `import { Hono } from "hono";

const hono = new Hono();

export default hono;
`;
}

export function buildEndpointsJs(flavor = "simple") {
    if (flavor === "sendInput") {
        return `import { Hono } from "hono";

export default function endPoints(input = {}) {
  const { dataStore } = input;
  const endPoints = new Hono();
  return endPoints;
}
`;
    }

    return `import { Hono } from "hono";

const endPoints = new Hono();

export default endPoints;
`;
}

function insertImport(source, importLine) {
    if (source.includes(importLine)) {
        return { source, changed: false };
    }
    const lines = source.split(/\r?\n/);
    let lastImportIdx = -1;
    for (let i = 0; i < lines.length; i++) {
        if (/^import\s+/.test(lines[i])) lastImportIdx = i;
    }
    lines.splice(lastImportIdx + 1, 0, importLine);
    return { source: lines.join("\n"), changed: true };
}

function insertBeforePattern(source, snippet, patterns) {
    const lines = source.split(/\r?\n/);
    let insertIdx = -1;
    for (const pattern of patterns) {
        insertIdx = lines.findIndex((line) => pattern.test(line));
        if (insertIdx !== -1) break;
    }
    if (insertIdx === -1) insertIdx = lines.length;
    lines.splice(insertIdx, 0, snippet, "");
    return lines.join("\n");
}

export function hookIntoFile(absPath, { instanceName, folder, file = "routes", flavor = "simple" }) {
    if (!fs.existsSync(absPath)) {
        return { hooked: false, reason: `File does not exist: ${path.basename(absPath)}` };
    }
    const fileName = file === "endpoints" ? "endPoints.js" : "routes.js";
    const suffix = file === "endpoints" ? "EndPoints" : "Routes";
    const localName = toLocalName(folder, suffix);
    const importPath = `./${folder}/${fileName}`;
    const routePath = `/${folder}`;
    const importLine = `import ${localName} from "${importPath}";`;
    const consumeLine = flavor === "sendInput"
        ? `${instanceName}.route("${routePath}", ${localName}(input));`
        : `${instanceName}.route("${routePath}", ${localName});`;

    let source = fs.readFileSync(absPath, "utf8");
    const imp = insertImport(source, importLine);
    if (!imp.changed) {
        return { hooked: false, reason: `Already hooked (${importPath})`, importPath, localName };
    }

    source = insertBeforePattern(imp.source, consumeLine, [
        /^const\s+port\s*=/,
        /^serve\(/,
        /^export\s+default\s+/
    ]);
    fs.writeFileSync(absPath, source, "utf8");
    return { hooked: true, importPath, routePath, localName, consumeLine };
}

export function hookCrudIntoEndpoints(absPath, { operation = "read", prefix = "" }) {
    if (!fs.existsSync(absPath)) {
        return { hooked: false, reason: `File does not exist: ${path.basename(absPath)}` };
    }
    const op = CRUD_METHODS[operation] ? operation : "read";
    const method = CRUD_METHODS[op];
    const cleanPrefix = String(prefix || "").trim().replace(/^\/+|\/+$/g, "");
    const localName = `${cleanPrefix ? cleanPrefix.replace(/[^a-zA-Z0-9_$]/g, "") + "_" : ""}${op}Handler`;
    const routePath = cleanPrefix ? `/${cleanPrefix}/${op}` : `/${op}`;

    const source = fs.readFileSync(absPath, "utf8");
    if (source.includes(`const ${localName} =`)) {
        return { hooked: false, reason: `Already hooked (${localName})`, localName, routePath };
    }

    const declaration = `const ${localName} = async (c) => {\n  return c.json({\n    ok: true,\n    action: "${op}"\n  });\n};\n\nendPoints.${method}("${routePath}", ${localName});`;
    const updated = insertBeforePattern(source, declaration, [
        /^\s*return\s+endPoints;/,
        /^export\s+default\s+/
    ]);
    fs.writeFileSync(absPath, updated, "utf8");
    return { hooked: true, operation: op, method, localName, routePath };
}

export function writeFile(absPath, content) {
    ensureFolder(path.dirname(absPath));
    fs.writeFileSync(absPath, content, "utf8");
}
