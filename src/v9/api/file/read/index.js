import fs from "node:fs";
import { config, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";

export async function handleFileRead(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/fileRead`) return false;

    const relPath = url.searchParams.get("path") || "";
    if (!relPath) {
        sendJson(res, 400, { ok: false, error: "Query param ?path=... is required" });
        return true;
    }

    const absPath = resolveInsideRoot(relPath);
    if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
        sendJson(res, 404, { ok: false, error: `File not found: ${relPath}` });
        return true;
    }

    sendJson(res, 200, {
        ok: true,
        path: relPath.replace(/\\/g, "/"),
        content: fs.readFileSync(absPath, "utf8")
    });
    return true;
}
