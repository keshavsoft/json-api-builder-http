import { config, getRootDir } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";
import { buildTree } from "../../tree/buildTree.js";

export async function handleTree(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/tree`) return false;
    const rootDir = getRootDir();
    sendJson(res, 200, { ok: true, rootDir, tree: buildTree(rootDir) });
    return true;
}
