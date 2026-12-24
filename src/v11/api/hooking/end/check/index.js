import { config, getRootDir } from "../../../../config.js";
import { sendJson } from "../../../../http/sendJson.js";
import { scanEndpoints } from "./scanEndpoints/index.js";
import { buildEndpointsTree } from "./buildEndpointsTree/index.js";

/**
 * Thin orchestrator for GET /api/v11/hooking/end/check:
 * 1. Recursively scan the entire target repo for `end-points.js` files
 * 2. Build a filtered tree preserving full paths to those files
 */
export async function handleHookingEndCheck(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/hooking/end/check`) {
        return false;
    }

    const rootDir = getRootDir();
    const targetFile = "end-points.js";
    const matches = scanEndpoints(rootDir, targetFile);
    const filteredTree = buildEndpointsTree(matches);

    sendJson(res, 200, {
        ok: true,
        rootDir,
        targetFile,
        matches,
        filteredTree
    });
    return true;
}
