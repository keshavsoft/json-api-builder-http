import { sendJson } from "../../../http/sendJson.js";
import { getRunnerStatus } from "../processManager.js";

export function handleRunnerStatus(res) {
    sendJson(res, 200, getRunnerStatus());
    return true;
}
