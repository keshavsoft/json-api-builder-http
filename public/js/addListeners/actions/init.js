export function createInitAction(ctx, { populateTemplates, applyTree, openFile }) {
    return async () => {
        ctx.updateSelectedFolderLabel();

        const [infoRes, tplRes, treeRes] = await Promise.all([
            fetch("/api/info").then((r) => r.json()),
            fetch("/api/templates").then((r) => r.json()),
            fetch("/api/tree").then((r) => r.json())
        ]);

        if (infoRes.ok) ctx.els.rootDirEl.textContent = infoRes.rootDir;
        if (tplRes.ok) populateTemplates(tplRes.templates);
        if (treeRes.ok) applyTree(treeRes.tree);

        if (ctx.uiState.activeFile) {
            await openFile(ctx.uiState.activeFile);
        }
    };
}
