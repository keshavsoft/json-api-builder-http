import fs from "node:fs";
import path from "node:path";
import printEstree from "estree-printer";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";

export function handleStarterApp(res) {
    const ast = inputPackage?.templates?.templates?.app?.simple || inputPackage?.templates?.app?.simple;
    if (!ast) {
        sendJson(res, 404, { ok: false, error: "app/simple template not found in json-api-builder-input" });
        return true;
    }

    const content = printEstree(ast);
    const absPath = resolveInsideRoot("app.js");
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, "utf8");

    sendJson(res, 201, {
        ok: true,
        key: "app.js",
        path: "app.js",
        content,
        tree: buildTree(getRootDir())
    });
    return true;
}
