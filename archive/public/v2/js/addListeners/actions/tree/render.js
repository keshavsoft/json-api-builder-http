export function createRenderTree(ctx, openFile) {
    const renderTree = (treeObj) => {
        const { els, uiState, isExpanded, toggleExpanded, updateSelectedFolderLabel, getLastTree } = ctx;
        els.treeContainerEl.replaceChildren();

        const keys = Object.keys(treeObj || {});
        if (keys.length === 0) {
            const empty = document.createElement("div");
            empty.className = "tree-empty";
            empty.textContent = "Empty directory. Create a folder or file above!";
            els.treeContainerEl.append(empty);
            return;
        }

        const buildNodes = (obj, parentPath) => {
            const frag = document.createDocumentFragment();
            for (const [name, value] of Object.entries(obj)) {
                const fullPath = parentPath ? `${parentPath}/${name}` : name;
                const isFolder = value && typeof value === "object";

                const row = document.createElement("div");
                row.className = "tree-row";
                if ((isFolder && uiState.selectedFolder === fullPath) || (!isFolder && uiState.activeFile === value)) {
                    row.classList.add("is-selected");
                }

                const icon = document.createElement("span");
                icon.className = "icon";
                icon.textContent = isFolder ? (isExpanded(fullPath) ? "▾" : "▸") : "📄";

                const label = document.createElement("span");
                label.textContent = name;

                row.append(icon, label);

                if (isFolder) {
                    row.addEventListener("click", () => {
                        uiState.selectedFolder = fullPath;
                        toggleExpanded(fullPath);
                        updateSelectedFolderLabel();
                        renderTree(getLastTree());
                    });
                    frag.append(row);

                    if (isExpanded(fullPath)) {
                        const children = document.createElement("div");
                        children.className = "tree-children";
                        children.append(buildNodes(value, fullPath));
                        frag.append(children);
                    }
                } else {
                    row.addEventListener("click", () => openFile(value));
                    frag.append(row);
                }
            }
            return frag;
        };

        els.treeContainerEl.append(buildNodes(treeObj, ""));
    };

    const applyTree = (treeObj) => {
        ctx.setLastTree(treeObj);
        renderTree(ctx.getLastTree());
    };

    return { renderTree, applyTree };
}
