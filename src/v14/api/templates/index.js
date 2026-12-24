import { config } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";
import { getTemplatesSourceMeta, listTemplates } from "../../templates/index.js";

import { handleTemplatesApp } from "./app/index.js";
import { handleTemplatesRoutes } from "./routes/index.js";
import { handleTemplatesEndPoints } from "./endPoints/index.js";

export async function handleTemplates(req, res, url) {
    if (await handleTemplatesApp(req, res, url)) return true;
    if (await handleTemplatesRoutes(req, res, url)) return true;
    if (await handleTemplatesEndPoints(req, res, url)) return true;

    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/templates`) return false;
    sendJson(res, 200, {
        ok: true,
        source: getTemplatesSourceMeta(),
        templates: listTemplates()
    });
    return true;
}
