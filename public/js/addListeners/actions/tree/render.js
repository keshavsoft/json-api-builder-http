export function createRenderTree(ctx, openFile) {
    const countTree = (obj) => {
        let folders = 0;
        let files = 0;
        for (const value of Object.values(obj || {})) {
            if (value && typeof value === "object") {
                folders++;
                const sub = countTree(value);
                folders += sub.folders;
                files += sub.files;
            } else {
                files++;
            }
        }
        return { folders, files };
    };

    const renderTree = (treeObj) => {
        const { els, uiState, saveUiState, isExpanded, toggleExpanded, updateSelectedFolderLabel, getLastTree } = ctx;
        els.treeContainerEl.replaceChildren();

        // Explicit clickable Root row so users can always target "/" confidently.
        const rootRow = document.createElement("div");
        rootRow.className = "tree-row";
        if (!uiState.selectedFolder) rootRow.classList.add("is-selected");
        const rootIcon = document.createElement("span");
        rootIcon.className = "icon";
        rootIcon.textContent = "🏠";
        const rootLabel = document.createElement("span");
        rootLabel.textContent = "/ (root)";
        rootRow.append(rootIcon, rootLabel);
        rootRow.addEventListener("click", () => {
            uiState.selectedFolder = "";
            saveUiState();
            updateSelectedFolderLabel();
            renderTree(getLastTree());
        });
        els.treeContainerEl.append(rootRow);

        const stats = countTree(treeObj);
        if (els.treeStatsEl) {
            els.treeStatsEl.textContent = `${stats.folders} folders · ${stats.files} files`;
        }
        updateDeleteFolderVisibility(treeObj);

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

    const getFolderNode = (obj, folderPath) => {
        if (!folderPath) return null;
        return folderPath.split("/").reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), obj);
    };

    const updateDeleteFolderVisibility = (treeObj) => {
        const btn = ctx.els.deleteFolderBtnEl;
        if (!btn) return;
        const node = getFolderNode(treeObj, ctx.uiState.selectedFolder);
        const isEmptyFolder = Boolean(node && typeof node === "object" && Object.keys(node).length === 0);
        btn.hidden = !isEmptyFolder;
    };

    const applyTree = (treeObj) => {
        ctx.setLastTree(treeObj);
        renderTree(ctx.getLastTree());
        updateDeleteFolderVisibility(ctx.getLastTree());
    };

    return { renderTree, applyTree };
}
