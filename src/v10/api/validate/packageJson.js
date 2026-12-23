import fs from "node:fs";
import path from "node:path";

export function checkPackageJson(rootDir) {
    const file = path.join(rootDir, "package.json");
    if (!fs.existsSync(file)) {
        return { name: "package.json", ok: false, detail: "Missing package.json in root" };
    }
    try {
        JSON.parse(fs.readFileSync(file, "utf8"));
        return { name: "package.json", ok: true, detail: "Exists and is valid JSON" };
    } catch (err) {
        return { name: "package.json", ok: false, detail: `Invalid JSON: ${err.message}` };
    }
}
