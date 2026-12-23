import http from "node:http";
import { handleApi } from "./api/routes.js";
import { getRootDir, setRootDir } from "./config.js";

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
        handleApi(req, res, url, getRootDir())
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
    });
}
