import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";
import analyzeAst from "ast-knowledge";
import appSnippets from "json-api-builder-input-snippets-app-js";
import { resolveInsideRoot } from "../../../config.js";

const readBody = (req) =>
    new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => { data += c; });
        req.on("end", () => resolve(data.trim() ? JSON.parse(data) : {}));
        req.on("error", reject);
    });

const replaceTokens = (node, map) =>
    JSON.parse(Object.entries(map).reduce((s, [k, v]) => s.split(k).join(v), JSON.stringify(node)));

export async function handleAlterApp(req, res, url, rootDir) {
    if (req.method !== "POST" || url.pathname !== "/api/alter/app/hook") return false;
    const { folder = "api", file = "routes", flavor = "simple" } = await readBody(req);
    const absPath = resolveInsideRoot("app.js");
    if (!fs.existsSync(absPath)) {
        res.writeHead(404, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
        res.end(JSON.stringify({ ok: false, error: "app.js does not exist" }, null, 2));
        return true;
    }

    const fileName = file === "endpoints" ? "endPoints.js" : "routes.js";
    const suffix = file === "endpoints" ? "EndPoints" : "Routes";
    const localName = `${String(folder).replace(/[^a-zA-Z0-9_$]/g, "")}${suffix}`;
    const importPath = `./${folder}/${fileName}`;
    const routePath = `/${folder}`;

    const ast = parse(fs.readFileSync(absPath, "utf8"), { ecmaVersion: "latest", sourceType: "module", locations: true });
    const knowledge = analyzeAst(ast);
    if (knowledge.imports.items.some((item) => item.source === importPath)) {
        res.writeHead(409, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
        res.end(JSON.stringify({ ok: false, hooked: false, reason: `Already hooked (${importPath})` }, null, 2));
        return true;
    }

    const body = [...ast.body];
    const blankLinesBefore = body.map((n, i) => (i === 0 ? 0 : Math.max(0, n.loc.start.line - body[i - 1].loc.end.line - 1)));
    const group = appSnippets[file] ?? {};
    const importAst = group.import?.[flavor] ?? group.import?.sendInput ?? group.import?.simple;
    const consumeAst = group.consume?.[flavor] ?? group.consume?.sendInput ?? group.consume?.simple;
    const tokens = { __LOCAL_NAME__: localName, __IMPORT_PATH__: importPath, __ROUTE_PATH__: routePath };

    const programCalls = (knowledge.routeCalls ?? []).filter((c) => c.scope === "program");
    const consumeIdx = programCalls.length ? programCalls[programCalls.length - 1].index + 1 : (knowledge.exports.defaultExport?.index ?? body.length);
    const importIdx = knowledge.imports.endIndex >= 0 ? knowledge.imports.endIndex + 1 : 0;

    if (consumeAst) {
        body.splice(consumeIdx, 0, replaceTokens(consumeAst, tokens));
        blankLinesBefore.splice(consumeIdx, 0, appSnippets.guidelines?.consume?.blankLinesBefore ?? 1);
    }
    if (importAst) {
        body.splice(importIdx, 0, replaceTokens(importAst, tokens));
        blankLinesBefore.splice(importIdx, 0, appSnippets.guidelines?.import?.blankLinesBefore ?? 0);
    }

    const output = body.map((stmt, i) => {
        const code = generate(stmt, { indent: "  ", lineEnd: "\n" }).trimEnd();
        return (i === 0 ? "" : "\n".repeat(1 + (blankLinesBefore[i] ?? 0))) + code;
    }).join("");
    fs.writeFileSync(absPath, output, "utf8");

    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, hooked: true, file: "app.js", importPath, routePath, localName }, null, 2));
    return true;
}
