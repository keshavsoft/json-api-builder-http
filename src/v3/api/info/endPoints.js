export async function handleInfo(req, res, url, rootDir) {
    if (req.method !== "GET" || url.pathname !== "/api/info") return false;
    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({
        ok: true,
        version: "v3",
        rootDir,
        architecture: "pure standalone endpoints (templates + snippets + ast-knowledge)"
    }, null, 2));
    return true;
}
