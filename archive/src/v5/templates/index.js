import { generate } from "astring";
import appTemplates from "json-api-builder-input-templates-app-js";
import routesTemplates from "json-api-builder-input-templates-routes-js";
import endpointsTemplates from "json-api-builder-input-templates-endpoints-js";
import { buildDataStoreFiles } from "../../v4/api/create/dataStore/templates.js";

const renderAst = (ast, layout = {}) => {
    if (!ast || ast.type !== "Program" || !Array.isArray(ast.body)) return "";
    const { indent = "  ", lineEnd = "\n", leadingBlankLines = 0, trailingNewline = false, blankLinesBefore = [] } = layout;
    const parts = ast.body.map((stmt, i) => {
        const code = generate(stmt, { indent, lineEnd }).trimEnd();
        const gap = i === 0 ? leadingBlankLines : (blankLinesBefore[i] ?? 0);
        return (i === 0 ? lineEnd.repeat(gap) : lineEnd.repeat(1 + gap)) + code;
    });
    return parts.join("") + (trailingNewline ? lineEnd : "");
};

const dsFiles = buildDataStoreFiles("items.json");

/**
 * Single template registry feeding both GET /api/templates and POST /api/file.
 * Add new templates here — zero new endpoints required.
 */
const registry = {
    "empty": {
        label: "Empty File",
        group: "General",
        defaultName: "index.js",
        render: () => ""
    },
    "package.json": {
        label: "package.json (Hono ESM)",
        group: "Project",
        defaultName: "package.json",
        render: ({ name = "hono-json-api" } = {}) => JSON.stringify({
            name,
            version: "1.0.0",
            type: "module",
            scripts: { start: "node app.js" },
            dependencies: {
                "@hono/node-server": "^1.13.0",
                hono: "^4.6.0"
            }
        }, null, 2) + "\n"
    },
    "data/json": {
        label: "data/flag.json (Starter JSON)",
        group: "Project",
        defaultName: "flag.json",
        render: () => JSON.stringify({ enabled: false }, null, 2) + "\n"
    },
    "app/simple": {
        label: "app.js — simple",
        group: "App",
        defaultName: "app.js",
        render: () => renderAst(appTemplates.estrees?.simple, appTemplates.layouts?.simple)
    },
    "app/sendInput": {
        label: "app.js — sendInput",
        group: "App",
        defaultName: "app.js",
        render: () => renderAst(appTemplates.estrees?.sendInput, appTemplates.layouts?.sendInput)
    },
    "routes/simple": {
        label: "routes.js — simple",
        group: "Routes",
        defaultName: "routes.js",
        render: () => renderAst(routesTemplates.estree, routesTemplates.layout)
    },
    "endpoints/simple": {
        label: "endPoints.js — simple",
        group: "Endpoints",
        defaultName: "endPoints.js",
        render: () => renderAst(endpointsTemplates.estrees?.simple, endpointsTemplates.layouts?.simple)
    },
    "endpoints/sendInput": {
        label: "endPoints.js — sendInput",
        group: "Endpoints",
        defaultName: "endPoints.js",
        render: () => renderAst(endpointsTemplates.estrees?.sendInput, endpointsTemplates.layouts?.sendInput)
    },
    "dataStore/resolveFile": {
        label: "dataStore / resolveFile.js",
        group: "DataStore",
        defaultName: "resolveFile.js",
        render: ({ tableName } = {}) => buildDataStoreFiles(tableName || "items.json")["resolveFile.js"]
    },
    "dataStore/readAll": {
        label: "dataStore / readAll.js",
        group: "DataStore",
        defaultName: "readAll.js",
        render: () => dsFiles["readAll.js"]
    },
    "dataStore/writeAll": {
        label: "dataStore / writeAll.js",
        group: "DataStore",
        defaultName: "writeAll.js",
        render: () => dsFiles["writeAll.js"]
    },
    "dataStore/append": {
        label: "dataStore / append.js",
        group: "DataStore",
        defaultName: "append.js",
        render: () => dsFiles["append.js"]
    },
    "dataStore/appendWithTimeStamp": {
        label: "dataStore / appendWithTimeStamp.js",
        group: "DataStore",
        defaultName: "appendWithTimeStamp.js",
        render: () => dsFiles["appendWithTimeStamp.js"]
    },
    "dataStore/appendWithTSToken": {
        label: "dataStore / appendWithTSToken.js",
        group: "DataStore",
        defaultName: "appendWithTSToken.js",
        render: () => dsFiles["appendWithTSToken.js"]
    }
};

export function listTemplates() {
    return Object.entries(registry).map(([key, meta]) => ({
        key,
        label: meta.label,
        group: meta.group,
        defaultName: meta.defaultName
    }));
}

export function renderTemplate(key, options = {}) {
    const entry = registry[key];
    if (!entry) return null;
    return entry.render(options);
}
