import fs from "node:fs";
import path from "node:path";
import { resolveInsideRoot } from "../../../config.js";
import { buildDataStoreFiles } from "./templates.js";

const readBody = (req) =>
    new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => { data += c; });
        req.on("end", () => resolve(data.trim() ? JSON.parse(data) : {}));
        req.on("error", reject);
    });

export async function handleCreateDataStore(req, res, url) {
    if (req.method !== "POST" || url.pathname !== "/api/create/dataStore") return false;

    const { folder = "api/items", tableName } = await readBody(req);
    const cleanFolder = String(folder || "api/items").replace(/^\/+|\/+$/g, "");
    const baseName = path.posix.basename(cleanFolder) || "items";
    const resolvedTable = tableName || `${baseName}.json`;

    const relDir = `${cleanFolder}/dataStore`;
    const absDir = resolveInsideRoot(relDir);
    fs.mkdirSync(absDir, { recursive: true });

    const files = buildDataStoreFiles(resolvedTable);
    const created = [];

    for (const [fileName, content] of Object.entries(files)) {
        const filePath = path.join(absDir, fileName);
        fs.writeFileSync(filePath, content, "utf8");
        created.push(`${relDir}/${fileName}`);
    }

    res.writeHead(201, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({
        ok: true,
        folder: relDir,
        tableName: resolvedTable,
        files: created
    }, null, 2));
    return true;
}
