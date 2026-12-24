import printEstree from "estree-printer";
import inputPackage from "json-api-builder-input";

const isProgramAst = (node) =>
    Boolean(node && typeof node === "object" && node.type === "Program" && Array.isArray(node.body));

/**
 * Single Source of Truth:
 * Recursively discovers every ESTree Program AST inside `json-api-builder-input`'s `templates`
 * and also exposes starter files (`package.json`, `.env`, `.env.local`, `README.md`).
 * Uses `estree-printer` so semicolons attach cleanly (`};`) with no stray `;` lines.
 */
function discoverTemplates(obj, prefix = "", map = new Map()) {
    if (!obj || typeof obj !== "object") return map;

    for (const [key, value] of Object.entries(obj)) {
        if (!value || typeof value !== "object") continue;
        const fullKey = prefix ? `${prefix}/${key}` : key;
        if (isProgramAst(value)) {
            const parts = fullKey.split("/");
            const group = parts.length > 1 ? parts[0] : "Templates";
            const defaultName = key.endsWith(".js") ? key : `${key}.js`;
            map.set(fullKey, {
                key: fullKey,
                label: fullKey,
                group,
                defaultName,
                kind: "ast",
                value
            });
        } else {
            discoverTemplates(value, fullKey, map);
        }
    }

    return map;
}

const discovered = discoverTemplates(inputPackage?.templates?.templates || inputPackage?.templates);

const starterFiles = inputPackage?.files || {};
for (const [fileName, content] of Object.entries(starterFiles)) {
    const key = `files/${fileName}`;
    discovered.set(key, {
        key,
        label: fileName,
        group: "Starter Files",
        defaultName: fileName,
        kind: "file",
        value: content
    });
}

export function listTemplates() {
    const items = [
        { key: "empty", label: "Empty File", group: "General", defaultName: "index.js" }
    ];

    for (const { key, label, group, defaultName } of discovered.values()) {
        items.push({ key, label, group, defaultName });
    }

    return items;
}

export function renderTemplate(key) {
    if (key === "empty") return "";
    const entry = discovered.get(key);
    if (!entry) return null;

    if (entry.kind === "file") {
        if (entry.value && typeof entry.value === "object") {
            return `${JSON.stringify(entry.value, null, 2)}\n`;
        }
        return String(entry.value ?? "");
    }

    return printEstree(entry.value);
}

export function getTemplatesSourceMeta() {
    return {
        package: "json-api-builder-input",
        version: inputPackage?.version || "unknown",
        count: discovered.size,
        starterFiles: Object.keys(starterFiles),
        printer: "estree-printer"
    };
}
