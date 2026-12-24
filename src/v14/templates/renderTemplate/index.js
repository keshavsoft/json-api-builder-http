import printEstree from "estree-printer";
import { discovered } from "../registry/index.js";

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
