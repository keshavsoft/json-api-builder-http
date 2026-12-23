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

        const targetPath = ctx.joinPath(ctx.uiState.selectedFolder, rawName);

        try {
            const res = await fetch(`${API_BASE}/fileCreate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: targetPath, template: selectedKey })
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
            ctx.setStatus(`Created /${data.path} (${selectedKey})`);
        } catch (err) {
            ctx.setStatus(`File failed: ${err.message}`);
        }
    };
}
