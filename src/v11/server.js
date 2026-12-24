import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleApi } from "./api/routes.js";
import { setRootDir } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../../public");

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png"
};

function serveStatic(req, res, url) {
    if (req.method !== "GET" && req.method !== "HEAD") return false;
    const reqPath = url.pathname === "/" ? "/index.html" : url.pathname;
    const safePath = path.resolve(PUBLIC_DIR, `.${reqPath}`);
    const relative = path.relative(PUBLIC_DIR, safePath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) return false;
    if (!fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) return false;

    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    if (req.method === "HEAD") {
        res.end();
        return true;
    }
    fs.createReadStream(safePath).pipe(res);
    return true;
}

export function createServer(rootDirOrOptions) {
    const targetDir = typeof rootDirOrOptions === "string"
        ? rootDirOrOptions
        : rootDirOrOptions?.rootDir;

    if (targetDir) {
        setRootDir(targetDir);
    }

    return http.createServer((req, res) => {
        if (req.method === "OPTIONS") {
            res.writeHead(200, {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            });
            res.end(JSON.stringify({ ok: true }));
            return;
        }

        const url = new URL(req.url, "http://localhost");
        if (url.pathname.startsWith("/api/") && !url.pathname.endsWith(".html")) {
            handleApi(req, res, url)
                .then((handled) => {
                    if (!handled) {
                        res.writeHead(404, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
                        res.end(JSON.stringify({ ok: false, error: `Unknown route: ${req.method} ${url.pathname}` }, null, 2));
                    }
                })
                .catch((err) => {
                    const status = err.message?.startsWith("Path escapes target rootDir") ? 400 : 500;
                    res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
                    res.end(JSON.stringify({ ok: false, error: err.message }, null, 2));
                });
            return;
        }

        if (!serveStatic(req, res, url)) {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            res.end(`Not found: ${url.pathname}`);
        }
    });
}
