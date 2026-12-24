import fs from "node:fs";
import path from "node:path";
import printEstree from "estree-printer";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../../config.js";
import { sendJson } from "../../../../http/sendJson.js";
import { buildTree } from "../../../../tree/buildTree.js";

export function handleAppDataStore(res) {
    const dataStore = inputPackage?.templates?.dataStore;
    if (!dataStore || typeof dataStore !== "object") {
        sendJson(res, 404, { ok: false, error: "dataStore templates not found in json-api-builder-input" });
        return true;
    }

    const files = [];
    for (const [name, ast] of Object.entries(dataStore)) {
        if (!ast || ast.type !== "Program") continue;
        const fileName = name.endsWith(".js") ? name : `${name}.js`;
        const relPath = path.join("dataStore", fileName);
        const absPath = resolveInsideRoot(relPath);
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, printEstree(ast), "utf8");
        files.push(relPath.replace(/\\/g, "/"));
    }

    sendJson(res, 201, {
        ok: true,
        group: "dataStore",
        files,
        tree: buildTree(getRootDir())
    });
    return true;
}
