import { config, getRootDir } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";
import { getTemplatesSourceMeta } from "../../templates/index.js";

export async function handleInfo(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/info`) return false;
    sendJson(res, 200, {
        ok: true,
        version: "v10",
        apiBase: config.apiBase,
        rootDir: getRootDir(),
        templatesSource: getTemplatesSourceMeta(),
        architecture: "src/index.js barrel + /api/v1/* folder-per-endpoint + json-api-builder-input-templates"
    });
    return true;
}
