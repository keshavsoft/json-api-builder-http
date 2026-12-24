import { config } from "../../config.js";
import { handleRunnerStatus } from "./status/index.js";
import { handleRunnerInstall } from "./install/index.js";
import { handleRunnerStart } from "./start/index.js";
import { handleRunnerStop } from "./stop/index.js";
import { handleRunnerClear } from "./clear/index.js";
import { handleRunnerStream } from "./stream/index.js";

export async function handleRunner(req, res, url) {
    const base = `${config.apiBase}/runner`;

    if (req.method === "GET" && url.pathname === `${base}/status`) return handleRunnerStatus(res);
    if (req.method === "GET" && url.pathname === `${base}/stream`) return handleRunnerStream(req, res);
    if (req.method === "POST" && url.pathname === `${base}/install`) return handleRunnerInstall(res);
    if (req.method === "POST" && url.pathname === `${base}/start`) return handleRunnerStart(res);
    if (req.method === "POST" && url.pathname === `${base}/stop`) return handleRunnerStop(res);
    if (req.method === "POST" && url.pathname === `${base}/clear`) return handleRunnerClear(res);

    return false;
}
