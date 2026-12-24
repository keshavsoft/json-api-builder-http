import { sendJson } from "../../../http/sendJson.js";
import { stopActiveProcess } from "../processManager.js";

export function handleRunnerStop(res) {
    sendJson(res, 200, stopActiveProcess());
    return true;
}
