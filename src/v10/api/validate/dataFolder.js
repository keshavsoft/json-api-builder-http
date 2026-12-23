import fs from "node:fs";
import path from "node:path";

export function checkDataFolder(rootDir) {
    const dataPath = path.join(rootDir, "data");
    const ok = fs.existsSync(dataPath) && fs.statSync(dataPath).isDirectory();
    return {
        name: "data/",
        ok,
        detail: ok ? "data/ folder exists in root" : "Missing data/ folder in root"
    };
}
