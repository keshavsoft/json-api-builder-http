import fs from "node:fs";
import path from "node:path";
import { generate } from "astring";
import endpointsTemplates from "json-api-builder-input-templates-endpoints-js";
import { resolveInsideRoot } from "../../../config.js";

const readBody = (req) =>
    new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => { data += c; });
        req.on("end", () => resolve(data.trim() ? JSON.parse(data) : {}));
        req.on("error", reject);
    });

const render = (ast, layout = {}) => {
    const { indent = "  ", lineEnd = "\n", leadingBlankLines = 0, trailingNewline = false, blankLinesBefore = [] } = layout;
    const parts = ast.body.map((stmt, i) => {
        const code = generate(stmt, { indent, lineEnd }).trimEnd();
        const gap = i === 0 ? leadingBlankLines : (blankLinesBefore[i] ?? 0);
        return (i === 0 ? lineEnd.repeat(gap) : lineEnd.repeat(1 + gap)) + code;
    });
    return parts.join("") + (trailingNewline ? lineEnd : "");
};

export async function handleCreateEndpoints(req, res, url, rootDir) {
    if (req.method !== "POST" || url.pathname !== "/api/create/endpoints") return false;
    const { folder = "api", flavor = "simple" } = await readBody(req);
    const ast = endpointsTemplates.estrees?.[flavor] ?? endpointsTemplates.estrees?.simple;
    const layout = endpointsTemplates.layouts?.[flavor] ?? endpointsTemplates.layouts?.simple ?? {};
    const relPath = `${folder}/endPoints.js`;
    const absPath = resolveInsideRoot(relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, render(ast, layout), "utf8");
    res.writeHead(201, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, file: relPath, flavor }, null, 2));
    return true;
}
