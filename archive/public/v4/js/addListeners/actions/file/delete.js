import { API_BASE } from "../../../config.js";

export function createFileDeleteAction(ctx, applyTree) {
    return async () => {
        const target = ctx.uiState.activeFile;
        if (!target) return;
        if (!window.confirm(`Delete file /${target}?`)) return;

        try {
            const res = await fetch(`${API_BASE}/fileDelete`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: target })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            ctx.uiState.activeFile = "";
            ctx.saveUiState();
            ctx.els.activeFilePathEl.textContent = "No file selected";
            ctx.els.saveFileBtnEl.disabled = true;
            if (ctx.els.deleteFileBtnEl) ctx.els.deleteFileBtnEl.disabled = true;
            ctx.editor.setValue("// File deleted.\n");
            ctx.updateEditorFooter("", "");
            applyTree(data.tree);
            ctx.setStatus(`Deleted /${target}`);
        } catch (err) {
            ctx.setStatus(`Delete failed: ${err.message}`);
        }
    };
}
