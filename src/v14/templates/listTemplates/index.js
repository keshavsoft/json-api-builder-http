import { discovered } from "../registry/index.js";

export function listTemplates() {
    const items = [
        { key: "empty", label: "Empty File", group: "General", defaultName: "index.js" }
    ];

    for (const { key, label, group, defaultName } of discovered.values()) {
        items.push({ key, label, group, defaultName });
    }

    return items;
}
