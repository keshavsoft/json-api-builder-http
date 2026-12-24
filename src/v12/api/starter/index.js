import fs from "node:fs";
import path from "node:path";
import { config, getRootDir } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";

import { handleStarterPackageJson } from "./packageJson/index.js";
import { handleStarterEnv } from "./env/index.js";
import { handleStarterEnvLocal } from "./envLocal/index.js";
import { handleStarterReadme } from "./readme/index.js";
import { handleStarterApp } from "./app/index.js";
import { handleStarterPublic } from "./public/index.js";
import { handleStarterData } from "./data/index.js";
import { handleStarterDataStore } from "./dataStore/index.js";

const STARTER_ROUTES = {
    "package.json": { label: "package.json", targetPath: "package.json", slug: "packageJson", handler: handleStarterPackageJson },
    ".env": { label: ".env", targetPath: ".env", slug: "env", handler: handleStarterEnv },
    ".env.local": { label: ".env.local", targetPath: ".env.local", slug: "envLocal", handler: handleStarterEnvLocal },
    "README.md": { label: "README.md", targetPath: "README.md", slug: "readme", handler: handleStarterReadme },
    "app.js": { label: "app.js", targetPath: "app.js", slug: "app", handler: handleStarterApp },
    public: { label: "public/", targetPath: "public", slug: "public", handler: handleStarterPublic },
    data: { label: "data/", targetPath: "data", slug: "data", handler: handleStarterData },
    dataStore: { label: "dataStore/", targetPath: "dataStore", slug: "dataStore", handler: handleStarterDataStore }
};

function getStarterStatus(rootDir) {
    return Object.entries(STARTER_ROUTES).map(([key, item]) => ({
        key,
        label: item.label,
        targetPath: item.targetPath,
        endpoint: `${config.apiBase}/starter/${item.slug}`,
        exists: fs.existsSync(path.join(rootDir, item.targetPath))
    }));
}

export async function handleStarter(req, res, url) {
    const base = `${config.apiBase}/starter`;

    if (req.method === "GET" && url.pathname === base) {
        const rootDir = getRootDir();
        sendJson(res, 200, { ok: true, rootDir, items: getStarterStatus(rootDir) });
        return true;
    }

    if (req.method === "POST") {
        for (const item of Object.values(STARTER_ROUTES)) {
            if (url.pathname === `${base}/${item.slug}`) {
                return item.handler(res);
            }
        }
    }

    return false;
}
