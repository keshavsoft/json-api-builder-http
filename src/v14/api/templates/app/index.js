import fs from "node:fs";
import path from "node:path";
import inputPackage from "json-api-builder-input";
import { config, getRootDir } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";

import { handleAppRoutes } from "./routes/index.js";
import { handleAppEndPoints } from "./endpoints/index.js";
import { handleAppCrud } from "./crud/index.js";
import { handleAppHandlers } from "./handlers/index.js";
import { handleAppDataStore } from "./dataStore/index.js";

const isProgramAst = (v) => Boolean(v && typeof v === "object" && v.type === "Program" && Array.isArray(v.body));

const checkTargetsExist = (rootDir, targets) =>
    targets.length > 0 && targets.every((rel) => fs.existsSync(path.join(rootDir, rel)));

const getCrudFiles = () =>
    Object.entries(inputPackage?.templates?.crud?.hono || {})
        .filter(([, ast]) => isProgramAst(ast))
        .map(([name]) => (name.endsWith(".js") ? name : `${name}.js`));

const APP_GROUPS = [
    {
        key: "routes",
        label: "Routes",
        target: "routes.js",
        slug: "routes",
        handler: handleAppRoutes,
        getFiles: () => (isProgramAst(inputPackage?.templates?.routes) ? ["routes.js"] : [])
    },
    {
        key: "endpoints",
        label: "EndPoints",
        target: "end-points.js",
        slug: "endpoints",
        handler: handleAppEndPoints,
        getFiles: () =>
            inputPackage?.templates?.endPoints || inputPackage?.templates?.endpoints ? ["end-points.js"] : []
    },
    {
        key: "crud",
        label: "CRUD (hono)",
        target: "create.js, read.js, update.js, delete.js",
        slug: "crud",
        handler: handleAppCrud,
        getFiles: getCrudFiles
    },
    {
        key: "handlers",
        label: "Handlers",
        target: "handlers/",
        slug: "handlers",
        handler: handleAppHandlers,
        getFiles: () =>
            Object.entries(inputPackage?.templates?.handlers || {})
                .filter(([, ast]) => isProgramAst(ast))
                .map(([name]) => `handlers/${name.endsWith(".js") ? name : `${name}.js`}`)
    },
    {
        key: "dataStore",
        label: "DataStore",
        target: "dataStore/",
        slug: "dataStore",
        handler: handleAppDataStore,
        getFiles: () =>
            Object.entries(inputPackage?.templates?.dataStore || {})
                .filter(([, ast]) => isProgramAst(ast))
                .map(([name]) => `dataStore/${name.endsWith(".js") ? name : `${name}.js`}`)
    }
];

export async function handleTemplatesApp(req, res, url) {
    const base = `${config.apiBase}/templates/app`;

    if (req.method === "GET" && url.pathname === base) {
        const rootDir = getRootDir();
        const canHook = inputPackage?.rules?.app?.canHook || [];
        const groups = APP_GROUPS.map((g) => {
            const files = g.getFiles();
            return {
                key: g.key,
                label: g.label,
                target: g.target,
                endpoint: `${base}/${g.slug}`,
                inRules: canHook.includes(g.key),
                available: files.length > 0,
                files,
                exists: checkTargetsExist(rootDir, files)
            };
        });

        sendJson(res, 200, { ok: true, layer: "app", rootDir, canHook, groups });
        return true;
    }

    if (req.method === "POST") {
        for (const group of APP_GROUPS) {
            if (url.pathname === `${base}/${group.slug}`) {
                return group.handler(res);
            }
        }
    }

    return false;
}
