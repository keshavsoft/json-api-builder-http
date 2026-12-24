import fs from "node:fs";
import { config, getRootDir, resolveInsideRoot } from "../../../config.js";
import { readBody } from "../../../http/readBody.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export async function handleFileDelete(req, res, url) {
    if (req.method !== "POST" || url.pathname !== `${config.apiBase}/fileDelete`) return false;

    const { path: relPath = "" } = await readBody(req);
    const clean = String(relPath).trim().replace(/^\/+/, "");
    if (!clean) {
        sendJson(res, 400, { ok: false, error: "Body field 'path' is required" });
        return true;
    }

    const absPath = resolveInsideRoot(clean);
    if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
        sendJson(res, 404, { ok: false, error: `File not found: ${clean}` });
        return true;
    }

    fs.unlinkSync(absPath);

    sendJson(res, 200, {
        ok: true,
        path: clean.replace(/\\/g, "/"),
        deleted: true,
        tree: buildTree(getRootDir())
    });
    return true;
}
