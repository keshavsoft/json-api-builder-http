import fs from "node:fs";
import path from "node:path";
import { getRootDir } from "../../config.js";

const scan = (rootDir, currentDir = rootDir) =>
    fs.readdirSync(currentDir, { withFileTypes: true })
        .filter((e) => e.name !== "node_modules" && e.name !== ".git")
        .map((entry) => {
            const fullPath = path.join(currentDir, entry.name);
            const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
            if (entry.isDirectory()) {
                return { name: entry.name, path: relPath, type: "folder", children: scan(rootDir, fullPath) };
            }
            return { name: entry.name, path: relPath, type: "file" };
        });

export async function handleTree(req, res, url, rootDir = getRootDir()) {
    if (req.method !== "GET" || url.pathname !== "/api/tree") return false;
    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, rootDir, tree: scan(rootDir) }, null, 2));
    return true;
}
