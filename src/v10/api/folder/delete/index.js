import fs from "node:fs";
import { config, getRootDir, resolveInsideRoot } from "../../../config.js";
import { readBody } from "../../../http/readBody.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export async function handleFolderDelete(req, res, url) {
    if (req.method !== "POST" || url.pathname !== `${config.apiBase}/folderDelete`) return false;

    const { path: relPath = "" } = await readBody(req);
    const clean = String(relPath).trim().replace(/^\/+|\/+$/g, "");
    if (!clean) {
        sendJson(res, 400, { ok: false, error: "Cannot delete root folder" });
        return true;
    }

    const absDir = resolveInsideRoot(clean);
    if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
        sendJson(res, 404, { ok: false, error: `Folder not found: ${clean}` });
        return true;
    }

    // Safety rule: only delete a folder when it has zero files/subfolders inside.
    const entries = fs.readdirSync(absDir);
    if (entries.length > 0) {
        sendJson(res, 409, {
            ok: false,
            error: `Folder is not empty (${entries.length} item(s) inside): ${clean}`
        });
        return true;
    }

    fs.rmdirSync(absDir);

    sendJson(res, 200, {
        ok: true,
        path: clean.replace(/\\/g, "/"),
        deleted: true,
        tree: buildTree(getRootDir())
    });
    return true;
}
