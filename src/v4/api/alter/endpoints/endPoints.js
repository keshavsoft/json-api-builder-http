import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";
import analyzeAst from "ast-knowledge";
import endpointsSnippets from "json-api-builder-input-snippets-endpoints-js";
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

export async function handleAlterEndpoints(req, res, url, rootDir) {
    if (req.method !== "POST" || url.pathname !== "/api/alter/endpoints/crud") return false;
    const { target = "api/endPoints.js", operation = "read", prefix = "" } = await readBody(req);
    const absPath = resolveInsideRoot(target);
    if (!fs.existsSync(absPath)) {
        res.writeHead(404, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
        res.end(JSON.stringify({ ok: false, error: `${target} does not exist` }, null, 2));
        return true;
    }

    const cleanPrefix = String(prefix || "").trim().replace(/^\/+|\/+$/g, "");
    const localName = `${cleanPrefix ? cleanPrefix.replace(/[^a-zA-Z0-9_$]/g, "") + "_" : ""}${operation}Handler`;
    const routePath = cleanPrefix ? `/${cleanPrefix}/${operation}` : `/${operation}`;
    const tokens = { __LOCAL_NAME__: localName, __ROUTE_PATH__: routePath };

    const ast = parse(fs.readFileSync(absPath, "utf8"), { ecmaVersion: "latest", sourceType: "module", locations: true });
    const knowledge = analyzeAst(ast);
    const body = [...ast.body];
    const blankLinesBefore = body.map((n, i) => (i === 0 ? 0 : Math.max(0, n.loc.start.line - body[i - 1].loc.end.line - 1)));

    const programCalls = (knowledge.routeCalls ?? []).filter((c) => c.scope === "program");
    const insertIdx = programCalls.length ? programCalls[programCalls.length - 1].index + 1 : (knowledge.exports.defaultExport?.index ?? body.length);

    const declarationAst = endpointsSnippets.declaration?.[operation];
    const usageAst = endpointsSnippets.usage?.[operation];
    const stmts = [];
    const gaps = [];
    if (declarationAst) {
        stmts.push(replaceTokens(declarationAst, tokens));
        gaps.push(endpointsSnippets.guidelines?.declaration?.blankLinesBefore ?? 1);
    }
    if (usageAst) {
        stmts.push(replaceTokens(usageAst, tokens));
        gaps.push(endpointsSnippets.guidelines?.usage?.blankLinesBefore ?? 1);
    }
    body.splice(insertIdx, 0, ...stmts);
    blankLinesBefore.splice(insertIdx, 0, ...gaps);

    const output = body.map((stmt, i) => {
        const code = generate(stmt, { indent: "  ", lineEnd: "\n" }).trimEnd();
        return (i === 0 ? "" : "\n".repeat(1 + (blankLinesBefore[i] ?? 0))) + code;
    }).join("");
    fs.writeFileSync(absPath, output, "utf8");

    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, hooked: true, file: target, operation, localName, routePath }, null, 2));
    return true;
}
