import { sendJson } from "../../../http/sendJson.js";
import { clearLogs, getRunnerStatus } from "../processManager.js";

export function handleRunnerClear(res) {
    clearLogs();
    sendJson(res, 200, getRunnerStatus());
    return true;
}
