const STATE_KEY = "jabStudioState";

export function loadUiState() {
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
}

export function createUiContext({ editor, els }) {
    const uiState = loadUiState();
    let templates = [];
    let lastTree = {};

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
        const label = uiState.selectedFolder ? `/${uiState.selectedFolder}` : "/";
        els.selectedFolderEl.textContent = label;
        if (els.targetPathEl) els.targetPathEl.textContent = label;
    };

    const updateEditorFooter = (filePath, content = "") => {
        if (els.editorMetaFileEl) els.editorMetaFileEl.textContent = filePath ? `/${filePath}` : "No file open";
        if (els.editorMetaLinesEl) {
            const lines = content ? content.split(/\r?\n/).length : 0;
            els.editorMetaLinesEl.textContent = `${lines} ${lines === 1 ? "line" : "lines"}`;
        }
    };

    const joinPath = (folder, name) => {
        const cleanName = String(name || "").trim().replace(/^\/+/, "");
        if (!cleanName) return "";
        if (cleanName.includes("/")) return cleanName;
        return folder ? `${folder}/${cleanName}` : cleanName;
    };

    const isExpanded = (folderPath) => uiState.expandedFolders.includes(folderPath);

    const expandParents = (relPath) => {
        const parts = relPath.split("/");
        let acc = "";
        for (const part of parts) {
            acc = acc ? `${acc}/${part}` : part;
            if (!isExpanded(acc)) uiState.expandedFolders.push(acc);
        }
    };

    const toggleExpanded = (folderPath) => {
        if (isExpanded(folderPath)) {
            uiState.expandedFolders = uiState.expandedFolders.filter((p) => p !== folderPath);
        } else {
            uiState.expandedFolders.push(folderPath);
        }
        saveUiState();
    };

    return {
        editor,
        els,
        uiState,
        saveUiState,
        setStatus,
        updateSelectedFolderLabel,
        updateEditorFooter,
        joinPath,
        isExpanded,
        expandParents,
        toggleExpanded,
        getTemplates: () => templates,
        setTemplates: (items) => { templates = items; },
        getLastTree: () => lastTree,
        setLastTree: (tree) => { lastTree = tree || {}; }
    };
}
