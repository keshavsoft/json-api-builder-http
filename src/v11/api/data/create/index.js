import fs from "node:fs";
import path from "node:path";
import { config, getRootDir, resolveInsideRoot } from "../../../config.js";
import { readBody } from "../../../http/readBody.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export async function handleDataCreate(req, res, url) {
    if (req.method !== "POST" || url.pathname !== `${config.apiBase}/dataCreate`) return false;

    const { path: rawPath = "", content } = await readBody(req);
    const clean = String(rawPath).trim().replace(/^\/+/, "");
    if (!clean) {
        sendJson(res, 400, { ok: false, error: "Body field 'path' is required (e.g. clinics.json)" });
        return true;
    }

    const relPath = clean.startsWith("data/") ? clean : `data/${clean}`;
    if (!relPath.toLowerCase().endsWith(".json")) {
        sendJson(res, 400, { ok: false, error: "Only .json files are allowed inside /data" });
        return true;
    }

    const fileContent = typeof content === "string" ? content : "[]\n";
    const absPath = resolveInsideRoot(relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, fileContent, "utf8");

    sendJson(res, 201, {
        ok: true,
        path: relPath.replace(/\\/g, "/"),
        content: fileContent,
        tree: buildTree(getRootDir())
    });
    return true;
}
