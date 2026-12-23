export function createFileCreateAction(ctx, applyTree) {
    return async () => {
        const selectedKey = ctx.els.templateSelectEl.value;
        const meta = ctx.getTemplates().find((t) => t.key === selectedKey);
        const rawName = ctx.els.filePathInputEl.value.trim() || meta?.defaultName || "";
        const targetPath = ctx.joinPath(ctx.uiState.selectedFolder, rawName);
        if (!targetPath) {
            ctx.setStatus("Enter a file name");
            return;
        }

        try {
            const res = await fetch("/api/file", {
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
            ctx.editor.setValue(data.content);
            applyTree(data.tree);
            ctx.setStatus(`Created ${data.path} (${selectedKey})`);
        } catch (err) {
            ctx.setStatus(`File failed: ${err.message}`);
        }
    };
}
