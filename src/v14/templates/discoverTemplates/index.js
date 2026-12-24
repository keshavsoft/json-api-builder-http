export const isProgramAst = (node) =>
    Boolean(node && typeof node === "object" && node.type === "Program" && Array.isArray(node.body));

/**
 * Recursively discovers every ESTree Program AST inside an object tree.
 */
export function discoverTemplates(obj, prefix = "", map = new Map()) {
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
