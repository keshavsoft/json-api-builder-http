import fs from "node:fs";
import path from "node:path";
import { ensureFolder } from "./fs.js";

export function toLocalName(segment, suffix) {
    const clean = String(segment || "api").replace(/[^a-zA-Z0-9_$]/g, "");
    return `${clean || "api"}${suffix}`;
}

export function buildPackageJson(name = "hono-crud-api") {
    return JSON.stringify({
        name,
        version: "2.0.0",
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

export function buildDataFile(initialValue = { enabled: false }) {
    return JSON.stringify(initialValue, null, 2) + "\n";
}

export function buildAppJs(dataFile = "flag.json") {
    return `import fs from "node:fs";
import path from "node:path";
import { Hono } from "hono";
import { serve } from "@hono/node-server";

const dataRoot = path.resolve(process.cwd(), "data");
const dataFilePath = path.join(dataRoot, "${dataFile}");

const dataStore = {
  read() {
    if (!fs.existsSync(dataFilePath)) return {};
    return JSON.parse(fs.readFileSync(dataFilePath, "utf8"));
  },
  write(value) {
    fs.mkdirSync(dataRoot, { recursive: true });
    fs.writeFileSync(dataFilePath, JSON.stringify(value, null, 2) + "\\n", "utf8");
    return value;
  },
  remove() {
    if (fs.existsSync(dataFilePath)) fs.unlinkSync(dataFilePath);
    return { deleted: true };
  }
};

const input = {
  dataRoot,
  dataFile: "${dataFile}",
  dataStore
};

const app = new Hono();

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

export default function routes(input = {}) {
  const hono = new Hono();
  return hono;
}
`;
}

export function buildEndpointsJs() {
    return `import { Hono } from "hono";

export default function endPoints(input = {}) {
  const { dataStore } = input;
  const endPoints = new Hono();
  return endPoints;
}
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

export function hookIntoFile(absPath, { instanceName, folder, file = "routes" }) {
    if (!fs.existsSync(absPath)) {
        return { hooked: false, reason: `File does not exist: ${path.basename(absPath)}` };
    }
    const fileName = file === "endpoints" ? "endPoints.js" : "routes.js";
    const suffix = file === "endpoints" ? "EndPoints" : "Routes";
    const localName = toLocalName(folder, suffix);
    const importPath = `./${folder}/${fileName}`;
    const routePath = `/${folder}`;
    const importLine = `import ${localName} from "${importPath}";`;
    const consumeLine = instanceName === "hono"
        ? `  ${instanceName}.route("${routePath}", ${localName}(input));`
        : `${instanceName}.route("${routePath}", ${localName}(input));`;

    let source = fs.readFileSync(absPath, "utf8");
    const imp = insertImport(source, importLine);
    if (!imp.changed) {
        return { hooked: false, reason: `Already hooked (${importPath})`, importPath, localName };
    }

    source = insertBeforePattern(imp.source, consumeLine, [
        /^\s*return\s+hono;/,
        /^const\s+port\s*=/,
        /^serve\(/,
        /^export\s+default\s+/
    ]);
    fs.writeFileSync(absPath, source, "utf8");
    return { hooked: true, importPath, routePath, localName, consumeLine: consumeLine.trim() };
}

export function hookCrudIntoEndpoints(absPath, { operation = "read" }) {
    if (!fs.existsSync(absPath)) {
        return { hooked: false, reason: `File does not exist: ${path.basename(absPath)}` };
    }
    const templates = {
        create: `  endPoints.post("/", async (c) => {\n    const body = await c.req.json();\n    return c.json(dataStore.write(body), 201);\n  });`,
        read: `  endPoints.get("/", (c) => {\n    return c.json(dataStore.read());\n  });`,
        update: `  endPoints.put("/", async (c) => {\n    const body = await c.req.json();\n    const current = dataStore.read();\n    return c.json(dataStore.write({ ...current, ...body }));\n  });`,
        delete: `  endPoints.delete("/", (c) => {\n    return c.json(dataStore.remove());\n  });`
    };
    const op = templates[operation] ? operation : "read";
    const snippet = templates[op];

    const source = fs.readFileSync(absPath, "utf8");
    const marker = snippet.split("\n")[0].trim();
    if (source.includes(marker)) {
        return { hooked: false, reason: `Already hooked (${op})`, operation: op };
    }

    const updated = insertBeforePattern(source, snippet, [
        /^\s*return\s+endPoints;/,
        /^export\s+default\s+/
    ]);
    fs.writeFileSync(absPath, updated, "utf8");
    return { hooked: true, operation: op };
}

export function writeFile(absPath, content) {
    ensureFolder(path.dirname(absPath));
    fs.writeFileSync(absPath, content, "utf8");
}
