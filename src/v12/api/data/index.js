import fs from "node:fs";
import path from "node:path";
import { config, getRootDir } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";

function walkDataDir(dirPath, baseDir, jsonFiles, nonJsonFiles) {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            walkDataDir(fullPath, baseDir, jsonFiles, nonJsonFiles);
            continue;
        }
        const relPath = path.relative(baseDir, fullPath).replace(/\\/g, "/");
        if (entry.name.toLowerCase().endsWith(".json")) {
            jsonFiles.push(relPath);
        } else {
            nonJsonFiles.push(relPath);
        }
    }
}

export async function handleDataStatus(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/data`) return false;

    const rootDir = getRootDir();
    const dataDir = path.join(rootDir, "data");
    const exists = fs.existsSync(dataDir) && fs.statSync(dataDir).isDirectory();

    const jsonFiles = [];
    const nonJsonFiles = [];

    if (exists) {
        walkDataDir(dataDir, dataDir, jsonFiles, nonJsonFiles);
        jsonFiles.sort();
        nonJsonFiles.sort();
    }

    const totalFiles = jsonFiles.length + nonJsonFiles.length;
    const onlyJson = exists && nonJsonFiles.length === 0;

    sendJson(res, 200, {
        ok: exists && onlyJson,
        rootDir,
        dataPath: "data/",
        exists,
        onlyJson,
        totalFiles,
        jsonFiles,
        nonJsonFiles
    });
    return true;
}
