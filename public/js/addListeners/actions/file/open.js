import { API_BASE } from "../../../config.js";

export function createOpenFileAction(ctx, getRenderTree) {
    return async (relPath) => {
        try {
            const res = await fetch(`${API_BASE}/fileRead?path=${encodeURIComponent(relPath)}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            ctx.uiState.activeFile = data.path;
            ctx.saveUiState();
            ctx.els.activeFilePathEl.textContent = data.path;
            ctx.els.saveFileBtnEl.disabled = false;
            if (ctx.els.deleteFileBtnEl) ctx.els.deleteFileBtnEl.disabled = false;
            ctx.editor.setValue(data.content);
            ctx.updateEditorFooter(data.path, data.content);
            getRenderTree()(ctx.getLastTree());
            ctx.setStatus(`Opened /${data.path}`);
        } catch (err) {
            ctx.setStatus(`Open failed: ${err.message}`);
        }
    };
}
