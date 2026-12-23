import { API_BASE } from "../../../config.js";

export function createFileCreateAction(ctx, applyTree) {
    return async () => {
        const selectedKey = ctx.els.templateSelectEl.value;
        const rawName = ctx.els.filePathInputEl.value.trim();
        if (!rawName) {
            ctx.setStatus("Enter a file name first");
            ctx.els.filePathInputEl.focus();
            return;
        }

        const folder = ctx.uiState.selectedFolder;
        const isDataFolder = folder === "data" || folder.startsWith("data/");
        const targetPath = ctx.joinPath(folder, rawName);

        const endpoint = isDataFolder ? `${API_BASE}/dataCreate` : `${API_BASE}/fileCreate`;
        const payload = isDataFolder
            ? { path: targetPath }
            : { path: targetPath, template: selectedKey };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            const parentDir = data.path.split("/").slice(0, -1).join("/");
            if (parentDir) ctx.expandParents(parentDir);

            ctx.uiState.activeFile = data.path;
            ctx.saveUiState();
            ctx.els.filePathInputEl.value = "";
            ctx.els.activeFilePathEl.textContent = data.path;
            ctx.els.saveFileBtnEl.disabled = false;
            if (ctx.els.deleteFileBtnEl) ctx.els.deleteFileBtnEl.disabled = false;
            ctx.editor.setValue(data.content);
            ctx.updateEditorFooter(data.path, data.content);
            applyTree(data.tree);
            ctx.setStatus(isDataFolder ? `Created JSON /${data.path}` : `Created /${data.path} (${selectedKey})`);
        } catch (err) {
            ctx.setStatus(`File failed: ${err.message}`);
        }
    };
}
