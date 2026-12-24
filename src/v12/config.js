import path from "node:path";

/**
 * Single centralized configuration for the entire v6 builder server.
 * Defaults to process.cwd() and can be overridden from outside via setRootDir().
 */
export const config = {
    rootDir: path.resolve(process.cwd()),
    apiBase: "/api/v12"
};

export function setRootDir(nextDir) {
    if (!nextDir) return config.rootDir;
    config.rootDir = path.resolve(nextDir);
    return config.rootDir;
}

export function getRootDir() {
    return config.rootDir;
}

/**
 * Resolves a relative path against config.rootDir and prevents escaping outside it.
 */
export function resolveInsideRoot(relPath = "") {
    const root = getRootDir();
    const resolved = path.resolve(root, relPath);
    const relative = path.relative(root, resolved);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
        throw new Error(`Path escapes target rootDir: ${relPath}`);
    }
    return resolved;
}
