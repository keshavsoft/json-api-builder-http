#!/usr/bin/env node
import { createServer } from "../src/v4/server.js";
import { getRootDir, setRootDir } from "../src/v4/config.js";

const args = process.argv.slice(2);
const dirFlagIdx = args.indexOf("--dir");
const cliDir = dirFlagIdx >= 0 ? args[dirFlagIdx + 1] : undefined;
const port = Number(process.env.PORT || 3002);

// Single external entry point that assigns the generalized target rootDir variable.
setRootDir(cliDir || process.env.TARGET_DIR || process.cwd());

const server = createServer();
server.listen(port, () => {
    console.log(`json-api-builder-http (v4) running on http://localhost:${port}`);
    console.log(`Target directory (config.rootDir): ${getRootDir()}`);
});
