#!/usr/bin/env node
import { createServer } from "../src/v3/server.js";

const port = Number(process.env.PORT || 3002);
const rootDir = process.cwd();

const server = createServer(rootDir);
server.listen(port, () => {
    console.log(`json-api-builder-http (v3) running on http://localhost:${port}`);
    console.log(`Target directory: ${rootDir}`);
});
