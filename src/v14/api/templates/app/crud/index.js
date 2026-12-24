import fs from "node:fs";
import path from "node:path";
import printEstree from "estree-printer";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../../config.js";
import { sendJson } from "../../../../http/sendJson.js";
import { buildTree } from "../../../../tree/buildTree.js";

export function handleAppCrud(res) {
    const honoCrud = inputPackage?.templates?.crud?.hono;
    if (!honoCrud || typeof honoCrud !== "object") {
        sendJson(res, 404, { ok: false, error: "crud.hono templates not found in json-api-builder-input" });
        return true;
    }

    const files = [];
    for (const [name, ast] of Object.entries(honoCrud)) {
        if (!ast || ast.type !== "Program") continue;
        const fileName = name.endsWith(".js") ? name : `${name}.js`;
        const absPath = resolveInsideRoot(fileName);
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, printEstree(ast), "utf8");
        files.push(fileName);
    }

    sendJson(res, 201, {
        ok: true,
        group: "crud",
        files,
        tree: buildTree(getRootDir())
    });
    return true;
}
