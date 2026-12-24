import fs from "node:fs";
import path from "node:path";

export function checkAppFile(rootDir) {
    const ok = fs.existsSync(path.join(rootDir, "app.js"));
    return {
        name: "app.js",
        ok,
        detail: ok ? "app.js exists in root" : "Missing app.js in root"
    };
}
