import { config } from "../../../config.js";
import { sendJson } from "../../../http/sendJson.js";

export async function handleTemplatesRoutes(req, res, url) {
    if (req.method === "GET" && url.pathname === `${config.apiBase}/templates/routes`) {
        sendJson(res, 200, { ok: true, layer: "routes", items: [] });
        return true;
    }
    return false;
}
