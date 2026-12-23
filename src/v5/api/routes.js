import fs from "node:fs";
import path from "node:path";
import { getRootDir, resolveInsideRoot } from "../config.js";
import { buildTree } from "../tree/buildTree.js";
import { listTemplates, renderTemplate } from "../templates/index.js";

const CORS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
};

const sendJson = (res, status, payload) => {
    res.writeHead(status, CORS);
    res.end(JSON.stringify(payload, null, 2));
};

const readBody = (req) =>
    new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => { data += c; });
        req.on("end", () => {
            try {
                resolve(data.trim() ? JSON.parse(data) : {});
            } catch (err) {
                reject(new Error(`Invalid JSON body: ${err.message}`));
            }
        });
        req.on("error", reject);
    });

/**
 * Minimal v5 API:
 * - Read helpers: GET /api/info, GET /api/tree, GET /api/templates, GET /api/file?path=...
 * - Write primitives (only 2!): POST /api/folder, POST /api/file
 */
export async function handleApi(req, res, url) {
    const rootDir = getRootDir();

    if (req.method === "GET" && url.pathname === "/api/info") {
        sendJson(res, 200, {
            ok: true,
            version: "v5",
            rootDir,
            architecture: "2 write endpoints (POST /api/folder, POST /api/file) + object tree + template registry + CodeMirror 6 UI"
        });
        return true;
    }

    if (req.method === "GET" && url.pathname === "/api/tree") {
        sendJson(res, 200, { ok: true, rootDir, tree: buildTree(rootDir) });
        return true;
    }

    if (req.method === "GET" && url.pathname === "/api/templates") {
        sendJson(res, 200, { ok: true, templates: listTemplates() });
        return true;
    }

    if (req.method === "GET" && url.pathname === "/api/file") {
        const relPath = url.searchParams.get("path") || "";
        if (!relPath) {
            sendJson(res, 400, { ok: false, error: "Query param ?path=... is required" });
            return true;
        }
        const absPath = resolveInsideRoot(relPath);
        if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
            sendJson(res, 404, { ok: false, error: `File not found: ${relPath}` });
            return true;
        }
        const content = fs.readFileSync(absPath, "utf8");
        sendJson(res, 200, { ok: true, path: relPath.replace(/\\/g, "/"), content });
        return true;
    }

    if (req.method === "POST" && url.pathname === "/api/folder") {
        const { path: relPath = "" } = await readBody(req);
        const clean = String(relPath).trim().replace(/^\/+|\/+$/g, "");
        if (!clean) {
            sendJson(res, 400, { ok: false, error: "Body field 'path' is required" });
            return true;
        }
        const absDir = resolveInsideRoot(clean);
        fs.mkdirSync(absDir, { recursive: true });
        sendJson(res, 201, {
            ok: true,
            path: clean.replace(/\\/g, "/"),
            tree: buildTree(rootDir)
        });
        return true;
    }

    if (req.method === "POST" && url.pathname === "/api/file") {
        const { path: relPath = "", template, content, options } = await readBody(req);
        const clean = String(relPath).trim().replace(/^\/+/, "");
        if (!clean) {
            sendJson(res, 400, { ok: false, error: "Body field 'path' is required" });
            return true;
        }

        let fileContent = "";
        if (typeof content === "string") {
            fileContent = content;
        } else if (template) {
            const rendered = renderTemplate(template, options);
            if (rendered === null) {
                sendJson(res, 400, { ok: false, error: `Unknown template: ${template}` });
                return true;
            }
            fileContent = rendered;
        }

        const absPath = resolveInsideRoot(clean);
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, fileContent, "utf8");

        sendJson(res, 201, {
            ok: true,
            path: clean.replace(/\\/g, "/"),
            template: template || null,
            content: fileContent,
            tree: buildTree(rootDir)
        });
        return true;
    }

    return false;
}
