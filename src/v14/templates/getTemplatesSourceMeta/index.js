import inputPackage from "json-api-builder-input";
import { discovered, starterFiles } from "../registry/index.js";

export function getTemplatesSourceMeta() {
    return {
        package: "json-api-builder-input",
        version: inputPackage?.version || "unknown",
        count: discovered.size,
        starterFiles: Object.keys(starterFiles),
        printer: "estree-printer"
    };
}
