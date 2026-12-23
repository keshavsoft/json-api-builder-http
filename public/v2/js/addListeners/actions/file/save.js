export function createFileSaveAction(ctx, applyTree) {
    return async () => {
        if (!ctx.uiState.activeFile) return;

        try {
            const res = await fetch("/api/file", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    path: ctx.uiState.activeFile,
                    content: ctx.editor.getValue()
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

            applyTree(data.tree);
            ctx.setStatus(`Saved ${ctx.uiState.activeFile}`);
        } catch (err) {
            ctx.setStatus(`Save failed: ${err.message}`);
        }
    };
}
