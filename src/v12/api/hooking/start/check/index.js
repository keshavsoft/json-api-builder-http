import { config, getRootDir } from "../../../../config.js";
import { sendJson } from "../../../../http/sendJson.js";
import { readInputRules } from "./readInputRules/index.js";
import { scanProjectTree } from "./scanProjectTree/index.js";
import { compareMatches } from "./compareMatches/index.js";
import { buildFilteredTree } from "./buildFilteredTree/index.js";

/**
 * Thin orchestrator for GET /api/v11/hooking/start/check:
 * 1. Read hook rules, target (`app.js`), and filename mappings from json-api-builder-input/v11
 * 2. Scan the target project root and immediate subfolders
 * 3. Compare scanned files against target filenames to find matches
 * 4. Build a clean 2-level filtered tree of hookable files
 */
export async function handleHookingStartCheck(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/hooking/start/check`) {
        return false;
    }

    const rootDir = getRootDir();
    const fromInput = readInputRules();
    const projectFiles = scanProjectTree(rootDir);
    const matches = compareMatches(projectFiles, fromInput.targetFiles);
    const filteredTree = buildFilteredTree(matches);

    sendJson(res, 200, {
        ok: true,
        rootDir,
        target: fromInput.target,
        fromInput,
        projectFiles,
        matches,
        filteredTree
    });
    return true;
}
