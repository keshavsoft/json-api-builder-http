import { handleInfo } from "./info/endPoints.js";
import { handleTree } from "./tree/endPoints.js";
import { handleCreate } from "./create/routes.js";
import { handleAlter } from "./alter/routes.js";

export async function handleApi(req, res, url, rootDir) {
    if (await handleInfo(req, res, url, rootDir)) return true;
    if (await handleTree(req, res, url, rootDir)) return true;
    if (await handleCreate(req, res, url, rootDir)) return true;
    if (await handleAlter(req, res, url, rootDir)) return true;
    return false;
}
