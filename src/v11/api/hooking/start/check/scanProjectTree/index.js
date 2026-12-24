import fs from "node:fs";
import path from "node:path";

/**
 * Step 2: Scan rootDir and its immediate next-level folders to list actual files present.
 */
export function scanProjectTree(rootDir) {
    const files = [];
    const entries = fs.readdirSync(rootDir, { withFileTypes: true });

    for (const entry of entries) {
        if (entry.isFile()) {
            files.push({
                folder: "/",
                file: entry.name,
                relativePath: entry.name
            });
            continue;
        }

        if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
            const subDir = path.join(rootDir, entry.name);
            const subEntries = fs.readdirSync(subDir, { withFileTypes: true });
            for (const subEntry of subEntries) {
                if (subEntry.isFile()) {
                    files.push({
                        folder: entry.name,
                        file: subEntry.name,
                        relativePath: `${entry.name}/${subEntry.name}`
                    });
                }
            }
        }
    }

    return files;
}
