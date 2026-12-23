import { handleAlterApp } from "./app/endPoints.js";
import { handleAlterRoutes } from "./routes/endPoints.js";
import { handleAlterEndpoints } from "./endpoints/endPoints.js";

export async function handleAlter(req, res, url, rootDir) {
    if (await handleAlterApp(req, res, url, rootDir)) return true;
    if (await handleAlterRoutes(req, res, url, rootDir)) return true;
    if (await handleAlterEndpoints(req, res, url, rootDir)) return true;
    return false;
}
