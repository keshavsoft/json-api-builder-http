import fs from "node:fs";
import path from "node:path";
import { config, getRootDir, resolveInsideRoot } from "../../config.js";
import { readBody } from "../../http/readBody.js";
import { sendJson } from "../../http/sendJson.js";
import { buildTree } from "../../tree/buildTree.js";
import { renderTemplate } from "../../templates/index.js";

const STARTER_ITEMS = [
    { key: "package.json", label: "package.json", targetPath: "package.json", templateKey: "files/package.json" },
    { key: ".env", label: ".env", targetPath: ".env", templateKey: "files/.env" },
    { key: ".env.local", label: ".env.local", targetPath: ".env.local", templateKey: "files/.env.local" },
    { key: "README.md", label: "README.md", targetPath: "README.md", templateKey: "files/README.md" },
    { key: "app.js", label: "app.js", targetPath: "app.js", templateKey: "app/simple" },
    { key: "public", label: "public/", targetPath: "public", type: "folder" },
    { key: "data", label: "data/", targetPath: "data", type: "folder" },
    { key: "dataStore", label: "dataStore/", targetPath: "dataStore", type: "folder" }
];

function getStarterStatus(rootDir) {
    return STARTER_ITEMS.map((item) => {
        const absPath = path.join(rootDir, item.targetPath);
        return {
            key: item.key,
            label: item.label,
            targetPath: item.targetPath,
            exists: fs.existsSync(absPath)
        };
    });
}

export async function handleStarter(req, res, url) {
    const base = `${config.apiBase}/starter`;

    if (req.method === "GET" && url.pathname === base) {
        const rootDir = getRootDir();
        const items = getStarterStatus(rootDir);
        const dataStoreExists = fs.existsSync(path.join(rootDir, "dataStore"));
        items.push({
            key: "dataStore",
            label: "dataStore/",
            targetPath: "dataStore",
            exists: dataStoreExists
        });
        sendJson(res, 200, { ok: true, rootDir, items });
        return true;
    }

    if (req.method === "POST" && url.pathname === `${base}/create`) {
        const { key = "" } = await readBody(req);
        const item = STARTER_ITEMS.find((entry) => entry.key === key);
        if (!item) {
            sendJson(res, 400, { ok: false, error: `Unknown starter key: ${key}` });
            return true;
        }

        const absPath = resolveInsideRoot(item.targetPath);
        if (item.type === "folder") {
            fs.mkdirSync(absPath, { recursive: true });
            sendJson(res, 201, {
                ok: true,
                key: item.key,
                path: item.targetPath,
                tree: buildTree(getRootDir())
            });
            return true;
        }

        const content = renderTemplate(item.templateKey);
        if (content === null) {
            sendJson(res, 404, { ok: false, error: `Template not found: ${item.templateKey}` });
            return true;
        }

        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, content, "utf8");

        sendJson(res, 201, {
            ok: true,
            key: item.key,
            path: item.targetPath,
            content,
            tree: buildTree(getRootDir())
        });
        return true;
    }

    return false;
}
