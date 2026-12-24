import { sendJson } from "../../../http/sendJson.js";
import { runNpmCommand } from "../processManager.js";

export function handleRunnerStart(res) {
    const result = runNpmCommand("start", ["run", "start"]);
    sendJson(res, result.ok ? 202 : 409, result);
    return true;
}
