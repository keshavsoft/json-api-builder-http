import { handleInfo } from "./info/index.js";
import { handleTree } from "./tree/index.js";
import { handleTemplates } from "./templates/index.js";
import { handleFolderCreate } from "./folder/create/index.js";
import { handleFolderDelete } from "./folder/delete/index.js";
import { handleFileRead } from "./file/read/index.js";
import { handleFileCreate } from "./file/create/index.js";
import { handleFileDelete } from "./file/delete/index.js";
import { handleDataStoreCreate } from "./dataStore/create/index.js";
import { handleDataCreate } from "./data/create/index.js";
import { handleDataStatus } from "./data/index.js";
import { handleStarter } from "./starter/index.js";
import { handleValidate } from "./validate/index.js";
import { handleHooking } from "./hooking/index.js";
import { handleRunner } from "./runner/index.js";

/**
 * Thin API orchestrator — each route lives in its own folder under /api/v10.
 */
export async function handleApi(req, res, url) {
    if (await handleInfo(req, res, url)) return true;
    if (await handleTree(req, res, url)) return true;
    if (await handleTemplates(req, res, url)) return true;
    if (await handleFolderCreate(req, res, url)) return true;
    if (await handleFolderDelete(req, res, url)) return true;
    if (await handleFileRead(req, res, url)) return true;
    if (await handleFileCreate(req, res, url)) return true;
    if (await handleFileDelete(req, res, url)) return true;
    if (await handleDataStoreCreate(req, res, url)) return true;
    if (await handleDataCreate(req, res, url)) return true;
    if (await handleDataStatus(req, res, url)) return true;
    if (await handleStarter(req, res, url)) return true;
    if (await handleValidate(req, res, url)) return true;
    if (await handleHooking(req, res, url)) return true;
    if (await handleRunner(req, res, url)) return true;
    return false;
}
