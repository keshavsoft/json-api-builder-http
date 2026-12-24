import fs from "node:fs";
import path from "node:path";

export function checkMainEntry(rootDir) {
    const appExists = fs.existsSync(path.join(rootDir, "app.js"));
    const file = path.join(rootDir, "package.json");
    if (!fs.existsSync(file)) {
        return { name: "package.json main", ok: false, detail: "Missing package.json" };
    }
    try {
        const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
        if (!appExists) {
            return { name: "package.json main", ok: false, detail: "app.js does not exist yet" };
        }
        const ok = pkg.main === "app.js" || pkg.main === "./app.js";
        return {
            name: "package.json main",
            ok,
            detail: ok ? `"main" points to ${pkg.main}` : `Expected "main": "app.js", found ${JSON.stringify(pkg.main)}`
        };
    } catch {
        return { name: "package.json main", ok: false, detail: "Cannot parse package.json" };
    }
}
