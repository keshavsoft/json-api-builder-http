import { API_BASE } from "../../../config.js";

export function createFileSaveAction(ctx, applyTree) {
    return async () => {
        if (!ctx.uiState.activeFile) return;

        try {
            const content = ctx.editor.getValue();
            const res = await fetch(`${API_BASE}/fileCreate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: ctx.uiState.activeFile, content })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            ctx.updateEditorFooter(ctx.uiState.activeFile, content);
            applyTree(data.tree);
            ctx.setStatus(`Saved /${ctx.uiState.activeFile}`);
        } catch (err) {
            ctx.setStatus(`Save failed: ${err.message}`);
        }
    };
}
