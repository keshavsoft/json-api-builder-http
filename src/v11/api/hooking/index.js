import { handleHookingStartCheck } from "./start/check/index.js";
import { handleHookingEndCheck } from "./end/check/index.js";

export async function handleHooking(req, res, url) {
    if (await handleHookingStartCheck(req, res, url)) return true;
    if (await handleHookingEndCheck(req, res, url)) return true;
    return false;
}
