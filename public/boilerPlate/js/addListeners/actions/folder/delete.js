import { API_BASE } from "../../../config.js";

export function createFolderDeleteAction(ctx, applyTree) {
    return async () => {
        const target = ctx.uiState.selectedFolder;
        if (!target) return;
        if (!window.confirm(`Delete empty folder /${target}?`)) return;

        try {
            const res = await fetch(`${API_BASE}/folderDelete`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: target })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            ctx.uiState.expandedFolders = ctx.uiState.expandedFolders.filter((p) => p !== target);
            const parts = target.split("/");
            parts.pop();
            ctx.uiState.selectedFolder = parts.join("/");
            ctx.saveUiState();
            ctx.updateSelectedFolderLabel();
            applyTree(data.tree);
            ctx.setStatus(`Deleted folder /${target}`);
        } catch (err) {
            ctx.setStatus(`Folder delete failed: ${err.message}`);
        }
    };
}
