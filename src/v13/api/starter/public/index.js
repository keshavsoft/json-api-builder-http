import fs from "node:fs";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterPublic(res) {
    const absPath = resolveInsideRoot("public");
    fs.mkdirSync(absPath, { recursive: true });

    sendJson(res, 201, {
        ok: true,
        key: "public",
        path: "public",
        tree: buildTree(getRootDir())
    });
    return true;
}
