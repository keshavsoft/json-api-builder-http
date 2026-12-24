/**
 * Step 2: Build a nested filtered tree preserving the full path to every `end-points.js` found.
 */
export function buildEndpointsTree(matches) {
    const tree = {};

    for (const item of matches) {
        const parts = item.relativePath.split("/");
        let current = tree;

        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            const isFile = i === parts.length - 1;
            if (isFile) {
                current[part] = item.relativePath;
            } else {
                if (!current[part]) current[part] = {};
                current = current[part];
            }
        }
    }

    return tree;
}
