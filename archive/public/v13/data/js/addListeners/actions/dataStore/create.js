import { API_BASE } from "../../../config.js";

export function createDataStoreCreateAction(ctx, applyTree) {
    return async () => {
        const folder = ctx.uiState.selectedFolder || "";
        try {
            const res = await fetch(`${API_BASE}/dataStoreCreate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ folder })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            ctx.expandParents(data.folder);
            ctx.uiState.selectedFolder = data.folder;
            ctx.saveUiState();
            ctx.updateSelectedFolderLabel();
            applyTree(data.tree);
            ctx.setStatus(`Created /${data.folder} (${data.files.length} files)`);
        } catch (err) {
            ctx.setStatus(`DataStore failed: ${err.message}`);
        }
    };
}
