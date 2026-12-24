import fs from "node:fs";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterData(res) {
    const absPath = resolveInsideRoot("data");
    fs.mkdirSync(absPath, { recursive: true });

    sendJson(res, 201, {
        ok: true,
        key: "data",
        path: "data",
        tree: buildTree(getRootDir())
    });
    return true;
}
