import { getRootDir } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";
import { getTemplatesSourceMeta } from "../../templates/index.js";

export async function handleInfo(req, res, url) {
    if (req.method !== "GET" || url.pathname !== "/api/info") return false;
    sendJson(res, 200, {
        ok: true,
        version: "v6",
        rootDir: getRootDir(),
        templatesSource: getTemplatesSourceMeta(),
        architecture: "folder-per-endpoint + json-api-builder-input-templates single source of truth"
    });
    return true;
}
