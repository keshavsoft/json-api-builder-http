/**
 * Step 4: Build a clean 2-level tree containing only the matched hookable files.
 */
export function buildFilteredTree(matches) {
    const rootChildren = [];
    const folderMap = new Map();

    for (const item of matches) {
        if (item.folder === "/") {
            rootChildren.push({
                name: item.file,
                type: "file",
                path: item.relativePath
            });
            continue;
        }

        if (!folderMap.has(item.folder)) {
            const folderNode = {
                name: item.folder,
                type: "folder",
                children: []
            };
            folderMap.set(item.folder, folderNode);
            rootChildren.push(folderNode);
        }

        folderMap.get(item.folder).children.push({
            name: item.file,
            type: "file",
            path: item.relativePath
        });
    }

    return {
        name: "/",
        type: "folder",
        children: rootChildren
    };
}
