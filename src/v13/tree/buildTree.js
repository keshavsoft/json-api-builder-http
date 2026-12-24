import fs from "node:fs";
import path from "node:path";
import { getRootDir } from "../config.js";

/**
 * Builds an object-based tree representation of rootDir:
 * - Intermediate keys are folders (nested objects).
 * - Leaf nodes are files (string relative path).
 */
export function buildTree(rootDir = getRootDir(), currentDir = rootDir) {
    const tree = {};
    const entries = fs.readdirSync(currentDir, { withFileTypes: true })
        .filter((e) => e.name !== "node_modules" && e.name !== ".git")
        .sort((a, b) => {
            if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
            return a.name.localeCompare(b.name);
        });

    for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
        if (entry.isDirectory()) {
            tree[entry.name] = buildTree(rootDir, fullPath);
        } else {
            tree[entry.name] = relPath;
        }
    }

    return tree;
}
