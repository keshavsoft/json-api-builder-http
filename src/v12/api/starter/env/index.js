import fs from "node:fs";
import path from "node:path";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterEnv(res) {
    const raw = inputPackage?.files?.[".env"];
    if (raw === undefined) {
        sendJson(res, 404, { ok: false, error: ".env not found in json-api-builder-input" });
        return true;
    }

    const content = String(raw);
    const absPath = resolveInsideRoot(".env");
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, "utf8");

    sendJson(res, 201, {
        ok: true,
        key: ".env",
        path: ".env",
        content,
        tree: buildTree(getRootDir())
    });
    return true;
}
