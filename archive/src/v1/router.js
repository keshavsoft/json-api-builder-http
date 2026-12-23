import fs from "node:fs";
import { resolveSafePath, readTree, ensureFolder } from "./fs.js";
import { sendJson, readJsonBody } from "./http.js";
import {
    buildPackageJson,
    buildAppJs,
    buildRoutesJs,
    buildEndpointsJs,
    hookIntoFile,
    hookCrudIntoEndpoints,
    writeFile
} from "./codegen.js";

export async function handleRequest(req, res, rootDir) {
    if (req.method === "OPTIONS") {
        return sendJson(res, 200, { ok: true });
    }

    const url = new URL(req.url, "http://localhost");
    const { pathname } = url;
    const method = req.method;

    // Inspect
    if (method === "GET" && pathname === "/api/info") {
        return sendJson(res, 200, {
            ok: true,
            rootDir,
            endpoints: [
                "GET  /api/info",
                "GET  /api/tree",
                "GET  /api/file?path=...",
                "POST /api/folder",
                "POST /api/create/package",
                "POST /api/create/app",
                "POST /api/create/routes",
                "POST /api/create/endpoints",
                "POST /api/alter/app/hook",
                "POST /api/alter/routes/hook",
                "POST /api/alter/endpoints/crud"
            ]
        });
    }

    if (method === "GET" && pathname === "/api/tree") {
        return sendJson(res, 200, { ok: true, tree: readTree(rootDir) });
    }

    if (method === "GET" && pathname === "/api/file") {
        const relPath = url.searchParams.get("path") || "";
        const absPath = resolveSafePath(rootDir, relPath);
        if (!fs.existsSync(absPath)) {
            return sendJson(res, 404, { ok: false, error: `Not found: ${relPath}` });
        }
        return sendJson(res, 200, { ok: true, path: relPath, content: fs.readFileSync(absPath, "utf8") });
    }

    if (method === "POST" && pathname === "/api/folder") {
        const { path: relPath } = await readJsonBody(req);
        if (!relPath) return sendJson(res, 400, { ok: false, error: "path is required" });
        ensureFolder(resolveSafePath(rootDir, relPath));
        return sendJson(res, 201, { ok: true, path: relPath });
    }

    // Create
    if (method === "POST" && pathname === "/api/create/package") {
        const { name = "hono-api" } = await readJsonBody(req);
        writeFile(resolveSafePath(rootDir, "package.json"), buildPackageJson(name));
        return sendJson(res, 201, { ok: true, file: "package.json", name });
    }

    if (method === "POST" && pathname === "/api/create/app") {
        const { flavor = "simple" } = await readJsonBody(req);
        writeFile(resolveSafePath(rootDir, "app.js"), buildAppJs(flavor));
        return sendJson(res, 201, { ok: true, file: "app.js", flavor });
    }

    if (method === "POST" && pathname === "/api/create/routes") {
        const { folder = "api" } = await readJsonBody(req);
        const relPath = `${folder}/routes.js`;
        writeFile(resolveSafePath(rootDir, relPath), buildRoutesJs());
        return sendJson(res, 201, { ok: true, file: relPath });
    }

    if (method === "POST" && pathname === "/api/create/endpoints") {
        const { folder = "api", flavor = "simple" } = await readJsonBody(req);
        const relPath = `${folder}/endPoints.js`;
        writeFile(resolveSafePath(rootDir, relPath), buildEndpointsJs(flavor));
        return sendJson(res, 201, { ok: true, file: relPath, flavor });
    }

    // Alter / Hook
    if (method === "POST" && pathname === "/api/alter/app/hook") {
        const { folder = "api", file = "routes", flavor = "simple" } = await readJsonBody(req);
        const result = hookIntoFile(resolveSafePath(rootDir, "app.js"), {
            instanceName: "app",
            folder,
            file,
            flavor
        });
        return sendJson(res, result.hooked ? 200 : 409, { ok: result.hooked, file: "app.js", ...result });
    }

    if (method === "POST" && pathname === "/api/alter/routes/hook") {
        const { target = "api/routes.js", folder = "v1", file = "endpoints", flavor = "simple" } = await readJsonBody(req);
        const result = hookIntoFile(resolveSafePath(rootDir, target), {
            instanceName: "hono",
            folder,
            file,
            flavor
        });
        return sendJson(res, result.hooked ? 200 : 409, { ok: result.hooked, file: target, ...result });
    }

    if (method === "POST" && pathname === "/api/alter/endpoints/crud") {
        const { target = "api/endPoints.js", operation = "read", prefix = "" } = await readJsonBody(req);
        const result = hookCrudIntoEndpoints(resolveSafePath(rootDir, target), { operation, prefix });
        return sendJson(res, result.hooked ? 200 : 409, { ok: result.hooked, file: target, ...result });
    }

    return sendJson(res, 404, { ok: false, error: `Unknown route: ${method} ${pathname}` });
}
