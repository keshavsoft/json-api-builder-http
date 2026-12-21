import fs from "node:fs";
import path from "node:path";

export function resolveSafePath(rootDir, relPath = "") {
    const resolved = path.resolve(rootDir, relPath);
    const rootResolved = path.resolve(rootDir);
    if (!resolved.startsWith(rootResolved)) {
        throw new Error(`Path escapes root directory: ${relPath}`);
    }
    return resolved;
}

export function readTree(rootDir, currentDir = rootDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    return entries
        .filter((e) => e.name !== "node_modules" && e.name !== ".git")
        .map((entry) => {
            const fullPath = path.join(currentDir, entry.name);
            const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
            if (entry.isDirectory()) {
                return { name: entry.name, path: relPath, type: "folder", children: readTree(rootDir, fullPath) };
            }
            return { name: entry.name, path: relPath, type: "file" };
        });
}

export function ensureFolder(absPath) {
    fs.mkdirSync(absPath, { recursive: true });
}
