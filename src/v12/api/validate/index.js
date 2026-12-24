import { config, getRootDir } from "../../config.js";
import { sendJson } from "../../http/sendJson.js";
import { checkPackageJson } from "./packageJson.js";
import { checkModuleType } from "./moduleType.js";
import { checkMainEntry } from "./mainEntry.js";
import { checkEnvFile } from "./envFile.js";
import { checkDataFolder } from "./dataFolder.js";
import { checkAppFile } from "./appFile.js";

export async function handleValidate(req, res, url) {
    if (req.method !== "GET" || url.pathname !== `${config.apiBase}/validate`) return false;
    const rootDir = getRootDir();
    const checks = [
        checkPackageJson(rootDir),
        checkModuleType(rootDir),
        checkMainEntry(rootDir),
        checkEnvFile(rootDir),
        checkDataFolder(rootDir),
        checkAppFile(rootDir)
    ];
    const passed = checks.filter((c) => c.ok).length;
    sendJson(res, 200, {
        ok: true,
        rootDir,
        allPassed: passed === checks.length,
        summary: `${passed}/${checks.length} checks passed`,
        checks
    });
    return true;
}
