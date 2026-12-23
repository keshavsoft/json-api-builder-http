import { API_BASE } from "../../../config.js";

export function createFolderCreateAction(ctx, applyTree) {
    return async () => {
        const raw = ctx.els.folderPathInputEl.value.trim();
        const targetPath = ctx.joinPath(ctx.uiState.selectedFolder, raw);
        if (!targetPath) {
            ctx.setStatus("Enter a folder path");
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/folderCreate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: targetPath })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            ctx.expandParents(data.path);
            ctx.uiState.selectedFolder = data.path;
            ctx.saveUiState();
            ctx.updateSelectedFolderLabel();
            ctx.els.folderPathInputEl.value = "";
            applyTree(data.tree);
            ctx.setStatus(`Created folder /${data.path}`);
        } catch (err) {
            ctx.setStatus(`Folder failed: ${err.message}`);
        }
    };
}
