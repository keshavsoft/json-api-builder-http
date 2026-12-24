import { sendJson } from "../../../http/sendJson.js";
import { runNpmCommand } from "../processManager.js";

export function handleRunnerInstall(res) {
    const result = runNpmCommand("install", ["install"]);
    sendJson(res, result.ok ? 202 : 409, result);
    return true;
}
