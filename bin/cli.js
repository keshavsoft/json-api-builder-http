#!/usr/bin/env node
import os from "node:os";
import qrcode from "qrcode-terminal";
import { createServer, getRootDir, setRootDir } from "../src/index.js";

function getLanIp() {
    const nets = os.networkInterfaces();
    for (const items of Object.values(nets)) {
        for (const info of items || []) {
            if (info.family === "IPv4" && !info.internal) {
                return info.address;
            }
        }
    }
    return null;
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage:");
    console.log("  json-api-builder-http               # start studio on process.cwd()");
    console.log("  json-api-builder-http --dir <path>  # target a specific project folder");
    console.log("  Env: PORT=3002  TARGET_DIR=<path>");
    process.exit(0);
}
const dirFlagIdx = args.indexOf("--dir");
const cliDir = dirFlagIdx >= 0 ? args[dirFlagIdx + 1] : undefined;
const port = Number(process.env.PORT || 3002);

setRootDir(cliDir || process.env.TARGET_DIR || process.cwd());

const server = createServer();
server.listen(port, "0.0.0.0", () => {
    const localUrl = `http://localhost:${port}`;
    const lanIp = getLanIp();
    const networkUrl = lanIp ? `http://${lanIp}:${port}` : null;

    console.log("");
    console.log("  json-api-builder-http (v14)");
    console.log(`  ➜  Local:   ${localUrl}`);
    if (networkUrl) {
        console.log(`  ➜  Network: ${networkUrl}`);
    }
    console.log(`  ➜  Target:  ${getRootDir()}`);
    console.log("");

    if (networkUrl) {
        console.log("  Scan QR code to open on mobile:");
        qrcode.generate(networkUrl, { small: true });
        console.log("");
    }
});
