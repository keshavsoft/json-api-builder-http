import fs from "node:fs";
import path from "node:path";

/**
 * Step 1: Recursively scan the entire rootDir (any depth) for `end-points.js` files.
 */
export function scanEndpoints(rootDir, targetFile = "end-points.js", currentDir = rootDir) {
    const matches = [];
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
        if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;

        const fullPath = path.join(currentDir, entry.name);
        if (entry.isDirectory()) {
            matches.push(...scanEndpoints(rootDir, targetFile, fullPath));
        } else if (entry.isFile() && entry.name === targetFile) {
            const relativePath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
            matches.push({
                file: entry.name,
                relativePath
            });
        }
    }

    return matches;
}
