import fs from "node:fs";
import path from "node:path";
import printEstree from "estree-printer";
import inputPackage from "json-api-builder-input";
import { getRootDir, resolveInsideRoot } from "../../../../config.js";
import { sendJson } from "../../../../http/sendJson.js";
import { buildTree } from "../../../../tree/buildTree.js";

const isAst = (v) => Boolean(v && typeof v === "object" && v.type === "Program" && Array.isArray(v.body));

function pickFirstAst(node) {
    if (!node || typeof node !== "object") return null;
    if (isAst(node)) return node;
    for (const val of Object.values(node)) {
        const found = pickFirstAst(val);
        if (found) return found;
    }
    return null;
}

export function handleAppRoutes(res) {
    const ast = pickFirstAst(inputPackage?.templates?.routes);
    if (!ast) {
        sendJson(res, 404, { ok: false, error: "routes template not found in json-api-builder-input" });
        return true;
    }

    const content = printEstree(ast);
    const absPath = resolveInsideRoot("routes.js");
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, "utf8");

    sendJson(res, 201, {
        ok: true,
        group: "routes",
        files: ["routes.js"],
        content,
        tree: buildTree(getRootDir())
    });
    return true;
}
