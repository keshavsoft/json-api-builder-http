import { getRootDir } from "../../config.js";

export async function handleInfo(req, res, url, rootDir = getRootDir()) {
    if (req.method !== "GET" || url.pathname !== "/api/info") return false;
    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({
        ok: true,
        version: "v4",
        rootDir,
        architecture: "centralized config.rootDir + standalone endpoints (templates + snippets + dataStore + ast-knowledge)"
    }, null, 2));
    return true;
}
