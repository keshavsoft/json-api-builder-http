import http from "node:http";
import { handleRequest } from "./router.js";

export function createServer(rootDir) {
    return http.createServer((req, res) => {
        handleRequest(req, res, rootDir).catch((err) => {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: err.message }));
        });
    });
}
