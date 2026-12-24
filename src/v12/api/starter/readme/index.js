import fs from "node:fs";
import path from "node:path";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterReadme(res) {
    const raw = inputPackage?.files?.["README.md"];
    if (raw === undefined) {
        sendJson(res, 404, { ok: false, error: "README.md not found in json-api-builder-input" });
        return true;
    }

    const content = String(raw);
    const absPath = resolveInsideRoot("README.md");
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, "utf8");

    sendJson(res, 201, {
        ok: true,
        key: "README.md",
        path: "README.md",
        content,
        tree: buildTree(getRootDir())
    });
    return true;
}
