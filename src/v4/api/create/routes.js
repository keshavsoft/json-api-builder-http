import { handleCreatePackage } from "./package/endPoints.js";
import { handleCreateData } from "./data/endPoints.js";
import { handleCreateDataStore } from "./dataStore/endPoints.js";
import { handleCreateApp } from "./app/endPoints.js";
import { handleCreateRoutes } from "./routes/endPoints.js";
import { handleCreateEndpoints } from "./endpoints/endPoints.js";

export async function handleCreate(req, res, url, rootDir) {
    if (await handleCreatePackage(req, res, url, rootDir)) return true;
    if (await handleCreateData(req, res, url, rootDir)) return true;
    if (await handleCreateDataStore(req, res, url, rootDir)) return true;
    if (await handleCreateApp(req, res, url, rootDir)) return true;
    if (await handleCreateRoutes(req, res, url, rootDir)) return true;
    if (await handleCreateEndpoints(req, res, url, rootDir)) return true;
    return false;
}
