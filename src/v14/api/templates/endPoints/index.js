import { config } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";

export async function handleTemplatesEndPoints(req, res, url) {
    if (req.method === "GET" && url.pathname === `${config.apiBase}/templates/endPoints`) {
        sendJson(res, 200, { ok: true, layer: "endPoints", items: [] });
        return true;
    }
    return false;
}
