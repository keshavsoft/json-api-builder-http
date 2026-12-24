import { config } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";
import { getTemplatesSourceMeta, listTemplates } from "../../templates/index.js";

export async function handleTemplates(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/templates`) return false;
    sendJson(res, 200, {
        ok: true,
        source: getTemplatesSourceMeta(),
        templates: listTemplates()
    });
    return true;
}
