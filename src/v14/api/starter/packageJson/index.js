import fs from "node:fs";
import path from "node:path";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterPackageJson(res) {
    const raw = inputPackage?.files?.["package.json"];
    if (!raw) {
        sendJson(res, 404, { ok: false, error: "package.json not found in json-api-builder-input" });
        return true;
    }

    const content = typeof raw === "object" ? `${JSON.stringify(raw, null, 2)}\n` : String(raw);
    const absPath = resolveInsideRoot("package.json");
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, "utf8");

    sendJson(res, 201, {
        ok: true,
        key: "package.json",
        path: "package.json",
        content,
        tree: buildTree(getRootDir())
    });
    return true;
}
