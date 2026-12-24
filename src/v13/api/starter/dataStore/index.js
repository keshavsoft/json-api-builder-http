import fs from "node:fs";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterDataStore(res) {
    const absPath = resolveInsideRoot("dataStore");
    fs.mkdirSync(absPath, { recursive: true });

    sendJson(res, 201, {
        ok: true,
        key: "dataStore",
        path: "dataStore",
        tree: buildTree(getRootDir())
    });
    return true;
}
