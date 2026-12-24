import { addSseClient, getLogs, getRunnerStatus } from "../processManager.js";

export function handleRunnerStream(req, res) {
    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive"
    });

    res.write(`event: status\ndata: ${JSON.stringify(getRunnerStatus())}\n\n`);
    for (const entry of getLogs()) {
        res.write(`event: log\ndata: ${JSON.stringify(entry)}\n\n`);
    }

    const remove = addSseClient(res);
    req.on("close", () => {
        remove();
    });
    return true;
}
