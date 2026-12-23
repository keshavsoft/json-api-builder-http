import fs from "node:fs";
import { resolveInsideRoot } from "../../../config.js";

const readBody = (req) =>
    new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => { data += c; });
        req.on("end", () => resolve(data.trim() ? JSON.parse(data) : {}));
        req.on("error", reject);
    });

export async function handleCreatePackage(req, res, url, rootDir) {
    if (req.method !== "POST" || url.pathname !== "/api/create/package") return false;
    const { name = "hono-crud-api" } = await readBody(req);
    const content = JSON.stringify({
        name,
        version: "1.0.0",
        type: "module",
        scripts: { start: "node app.js" },
        dependencies: {
            "@hono/node-server": "^1.13.0",
            hono: "^4.6.0"
        }
    }, null, 2) + "\n";
    fs.writeFileSync(resolveInsideRoot("package.json"), content, "utf8");
    res.writeHead(201, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, file: "package.json", name }, null, 2));
    return true;
}
