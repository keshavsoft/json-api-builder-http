import fs from "node:fs";
import path from "node:path";

export function checkModuleType(rootDir) {
    const file = path.join(rootDir, "package.json");
    if (!fs.existsSync(file)) {
        return { name: "package.json type", ok: false, detail: "Missing package.json" };
    }
    try {
        const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
        const ok = pkg.type === "module";
        return {
            name: "package.json type",
            ok,
            detail: ok ? '"type": "module" is set' : `Expected "type": "module", found ${JSON.stringify(pkg.type)}`
        };
    } catch {
        return { name: "package.json type", ok: false, detail: "Cannot parse package.json" };
    }
}
