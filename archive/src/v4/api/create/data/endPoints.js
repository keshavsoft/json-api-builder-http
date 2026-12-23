import fs from "node:fs";
import path from "node:path";
import { resolveInsideRoot } from "../../../config.js";

const readBody = (req) =>
    new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => { data += c; });
        req.on("end", () => resolve(data.trim() ? JSON.parse(data) : {}));
        req.on("error", reject);
    });

export async function handleCreateData(req, res, url, rootDir) {
    if (req.method !== "POST" || url.pathname !== "/api/create/data") return false;
    const { file = "flag.json", initial = { enabled: false } } = await readBody(req);
    const relPath = `data/${file}`;
    const absPath = resolveInsideRoot(relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, JSON.stringify(initial, null, 2) + "\n", "utf8");
    res.writeHead(201, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, file: relPath }, null, 2));
    return true;
}
