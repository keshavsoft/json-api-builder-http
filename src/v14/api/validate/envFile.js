import fs from "node:fs";
import path from "node:path";

export function checkEnvFile(rootDir) {
    const ok = fs.existsSync(path.join(rootDir, ".env"));
    return {
        name: ".env",
        ok,
        detail: ok ? ".env exists in root" : "Missing .env file in root"
    };
}
