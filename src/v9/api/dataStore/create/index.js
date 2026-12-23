import fs from "node:fs";
import path from "node:path";
import { config, getRootDir, resolveInsideRoot } from "../../../config.js";
import { readBody } from "../../../http/readBody.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";
import { listTemplates, renderTemplate } from "../../../templates/index.js";

export async function handleDataStoreCreate(req, res, url) {
    if (req.method !== "POST" || url.pathname !== `${config.apiBase}/dataStoreCreate`) return false;

    const { folder = "" } = await readBody(req);
    const cleanFolder = String(folder || "").trim().replace(/^\/+|\/+$/g, "");
    const relDir = cleanFolder ? `${cleanFolder}/dataStore` : "dataStore";
    const absDir = resolveInsideRoot(relDir);
    fs.mkdirSync(absDir, { recursive: true });

    const dataStoreTemplates = listTemplates().filter((t) => t.group === "dataStore");
    const created = [];

    for (const tpl of dataStoreTemplates) {
        const content = renderTemplate(tpl.key) ?? "";
        const relFile = `${relDir}/${tpl.defaultName}`;
        fs.writeFileSync(path.join(absDir, tpl.defaultName), content, "utf8");
        created.push(relFile);
    }

    sendJson(res, 201, {
        ok: true,
        folder: relDir,
        files: created,
        tree: buildTree(getRootDir())
    });
    return true;
}
