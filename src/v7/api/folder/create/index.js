import fs from "node:fs";
import { config, getRootDir, resolveInsideRoot } from "../../../config.js";
import { readBody } from "../../../http/readBody.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export async function handleFolderCreate(req, res, url) {
    if (req.method !== "POST" || url.pathname !== `${config.apiBase}/folderCreate`) return false;

    const { path: relPath = "" } = await readBody(req);
    const clean = String(relPath).trim().replace(/^\/+|\/+$/g, "");
    if (!clean) {
        sendJson(res, 400, { ok: false, error: "Body field 'path' is required" });
        return true;
    }

    const absDir = resolveInsideRoot(clean);
    fs.mkdirSync(absDir, { recursive: true });

    sendJson(res, 201, {
        ok: true,
        path: clean.replace(/\\/g, "/"),
        tree: buildTree(getRootDir())
    });
    return true;
}
