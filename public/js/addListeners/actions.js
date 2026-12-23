const STATE_KEY = "jabStudioState";

const loadUiState = () => {
    try {
        const raw = localStorage.getItem(STATE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                selectedFolder: parsed.selectedFolder || "",
                activeFile: parsed.activeFile || "",
                expandedFolders: Array.isArray(parsed.expandedFolders) ? parsed.expandedFolders : []
            };
        }
    } catch {
        // Ignore storage errors.
    }
    return { selectedFolder: "", activeFile: "", expandedFolders: [] };
};

export function createActions({ editor, els }) {
    const uiState = loadUiState();
    let templates = [];

    const saveUiState = () => {
        try {
            localStorage.setItem(STATE_KEY, JSON.stringify(uiState));
        } catch {
            // Ignore storage errors.
        }
    };

    const setStatus = (msg) => {
        els.statusEl.textContent = msg;
    };

    const updateSelectedFolderLabel = () => {
        els.selectedFolderEl.textContent = uiState.selectedFolder ? `/${uiState.selectedFolder}` : "/";
    };

    const joinPath = (folder, name) => {
        const cleanName = String(name || "").trim().replace(/^\/+/, "");
        if (!cleanName) return "";
        if (cleanName.includes("/")) return cleanName;
        return folder ? `${folder}/${cleanName}` : cleanName;
    };

    const isExpanded = (folderPath) => uiState.expandedFolders.includes(folderPath);

    const toggleExpanded = (folderPath) => {
        if (isExpanded(folderPath)) {
            uiState.expandedFolders = uiState.expandedFolders.filter((p) => p !== folderPath);
        } else {
            uiState.expandedFolders.push(folderPath);
        }
        saveUiState();
    };

    const renderTree = (treeObj) => {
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
                        renderTree(lastTree);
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

    let lastTree = {};

    const applyTree = (treeObj) => {
        lastTree = treeObj || {};
        renderTree(lastTree);
    };

    const openFile = async (relPath) => {
        try {
            const res = await fetch(`/api/file?path=${encodeURIComponent(relPath)}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
            uiState.activeFile = data.path;
            saveUiState();
            els.activeFilePathEl.textContent = data.path;
            els.saveFileBtnEl.disabled = false;
            editor.setValue(data.content);
            renderTree(lastTree);
            setStatus(`Opened ${data.path}`);
        } catch (err) {
            setStatus(`Open failed: ${err.message}`);
        }
    };

    const refreshTreeAction = async () => {
        const res = await fetch("/api/tree");
        const data = await res.json();
        if (data.ok) {
            applyTree(data.tree);
            setStatus("Tree refreshed");
        }
    };

    const createFolderAction = async () => {
        const raw = els.folderPathInputEl.value.trim();
        const targetPath = joinPath(uiState.selectedFolder, raw);
        if (!targetPath) {
            setStatus("Enter a folder path");
            return;
        }
        try {
            const res = await fetch("/api/folder", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: targetPath })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            const parts = data.path.split("/");
            let acc = "";
            for (const part of parts) {
                acc = acc ? `${acc}/${part}` : part;
                if (!isExpanded(acc)) uiState.expandedFolders.push(acc);
            }
            uiState.selectedFolder = data.path;
            saveUiState();
            updateSelectedFolderLabel();
            els.folderPathInputEl.value = "";
            applyTree(data.tree);
            setStatus(`Created folder ${data.path}`);
        } catch (err) {
            setStatus(`Folder failed: ${err.message}`);
        }
    };

    const templateChangeAction = () => {
        const selectedKey = els.templateSelectEl.value;
        const meta = templates.find((t) => t.key === selectedKey);
        if (meta && !els.filePathInputEl.value.trim()) {
            els.filePathInputEl.placeholder = uiState.selectedFolder
                ? `${uiState.selectedFolder}/${meta.defaultName}`
                : meta.defaultName;
        }
    };

    const createFileAction = async () => {
        const selectedKey = els.templateSelectEl.value;
        const meta = templates.find((t) => t.key === selectedKey);
        const rawName = els.filePathInputEl.value.trim() || meta?.defaultName || "";
        const targetPath = joinPath(uiState.selectedFolder, rawName);
        if (!targetPath) {
            setStatus("Enter a file name");
            return;
        }
        try {
            const res = await fetch("/api/file", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: targetPath, template: selectedKey })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            const dirParts = data.path.split("/").slice(0, -1);
            let acc = "";
            for (const part of dirParts) {
                acc = acc ? `${acc}/${part}` : part;
                if (!isExpanded(acc)) uiState.expandedFolders.push(acc);
            }
            uiState.activeFile = data.path;
            saveUiState();

            els.filePathInputEl.value = "";
            els.activeFilePathEl.textContent = data.path;
            els.saveFileBtnEl.disabled = false;
            editor.setValue(data.content);
            applyTree(data.tree);
            setStatus(`Created ${data.path} (${selectedKey})`);
        } catch (err) {
            setStatus(`File failed: ${err.message}`);
        }
    };

    const saveFileAction = async () => {
        if (!uiState.activeFile) return;
        try {
            const res = await fetch("/api/file", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    path: uiState.activeFile,
                    content: editor.getValue()
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
            applyTree(data.tree);
            setStatus(`Saved ${uiState.activeFile}`);
        } catch (err) {
            setStatus(`Save failed: ${err.message}`);
        }
    };

    const populateTemplates = (items) => {
        templates = items;
        els.templateSelectEl.replaceChildren();
        const groups = new Map();
        for (const item of items) {
            if (!groups.has(item.group)) groups.set(item.group, []);
            groups.get(item.group).push(item);
        }
        for (const [groupName, groupItems] of groups.entries()) {
            const optgroup = document.createElement("optgroup");
            optgroup.label = groupName;
            for (const item of groupItems) {
                const option = document.createElement("option");
                option.value = item.key;
                option.textContent = item.label;
                optgroup.append(option);
            }
            els.templateSelectEl.append(optgroup);
        }
        templateChangeAction();
    };

    const init = async () => {
        updateSelectedFolderLabel();
        const [infoRes, tplRes, treeRes] = await Promise.all([
            fetch("/api/info").then((r) => r.json()),
            fetch("/api/templates").then((r) => r.json()),
            fetch("/api/tree").then((r) => r.json())
        ]);

        if (infoRes.ok) els.rootDirEl.textContent = infoRes.rootDir;
        if (tplRes.ok) populateTemplates(tplRes.templates);
        if (treeRes.ok) applyTree(treeRes.tree);

        if (uiState.activeFile) {
            await openFile(uiState.activeFile);
        }
    };

    return {
        init,
        createFolderAction,
        createFileAction,
        refreshTreeAction,
        saveFileAction,
        templateChangeAction
    };
}
