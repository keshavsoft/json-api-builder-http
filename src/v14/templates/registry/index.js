import inputPackage from "json-api-builder-input";
import { discoverTemplates } from "../discoverTemplates/index.js";

export const discovered = discoverTemplates(inputPackage?.templates?.templates || inputPackage?.templates);

export const starterFiles = inputPackage?.files || {};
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
