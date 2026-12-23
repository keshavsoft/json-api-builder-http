import printEstree from "estree-printer";
import templatesPackage from "json-api-builder-input-templates";

const isProgramAst = (node) =>
    Boolean(node && typeof node === "object" && node.type === "Program" && Array.isArray(node.body));

/**
 * Single Source of Truth:
 * Recursively discovers every ESTree Program AST inside `json-api-builder-input-templates`.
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
                ast: value
            });
        } else {
            discoverTemplates(value, fullKey, map);
        }
    }

    return map;
}

const discovered = discoverTemplates(templatesPackage?.templates);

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
    return printEstree(entry.ast);
}

export function getTemplatesSourceMeta() {
    return {
        package: "json-api-builder-input-templates",
        version: templatesPackage?.version || "unknown",
        count: discovered.size,
        printer: "estree-printer"
    };
}
