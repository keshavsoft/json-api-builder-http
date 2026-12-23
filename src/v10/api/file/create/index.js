import fs from "node:fs";
import path from "node:path";
import { config, getRootDir, resolveInsideRoot } from "../../../config.js";
import { readBody } from "../../../http/readBody.js";
import { sendJson } from "../../../http/sendJson.js";
import { buildTree } from "../../../tree/buildTree.js";
import { renderTemplate } from "../../../templates/index.js";

export async function handleFileCreate(req, res, url) {
    if (req.method !== "POST" || url.pathname !== `${config.apiBase}/fileCreate`) return false;

    const { path: relPath = "", template, content } = await readBody(req);
    const clean = String(relPath).trim().replace(/^\/+/, "");
    if (!clean) {
        sendJson(res, 400, { ok: false, error: "Body field 'path' is required" });
        return true;
    }

    let fileContent = "";
    if (typeof content === "string") {
        fileContent = content;
    } else if (template) {
        const rendered = renderTemplate(template);
        if (rendered === null) {
            sendJson(res, 400, { ok: false, error: `Unknown template: ${template}` });
            return true;
        }
        fileContent = rendered;
    }

    const absPath = resolveInsideRoot(clean);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, fileContent, "utf8");

    sendJson(res, 201, {
        ok: true,
        path: clean.replace(/\\/g, "/"),
        template: template || null,
        content: fileContent,
        tree: buildTree(getRootDir())
    });
    return true;
}
