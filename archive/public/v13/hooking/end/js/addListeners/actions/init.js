import { API_BASE } from "../../config.js";

export function createInitAction(ctx, { populateTemplates, applyTree, openFile }) {
    return async () => {
        ctx.updateSelectedFolderLabel();
        if (ctx.els.apiBaseEl) ctx.els.apiBaseEl.textContent = API_BASE;

        const [infoRes, tplRes, treeRes] = await Promise.all([
            fetch(`${API_BASE}/info`).then((r) => r.json()),
            fetch(`${API_BASE}/templates`).then((r) => r.json()),
            fetch(`${API_BASE}/tree`).then((r) => r.json())
        ]);

        if (infoRes.ok && ctx.els.rootDirEl) ctx.els.rootDirEl.textContent = infoRes.rootDir;
        if (tplRes.ok && ctx.els.templateSelectEl) populateTemplates(tplRes.templates);
        if (treeRes.ok) applyTree(treeRes.tree);

        if (ctx.uiState.activeFile) {
            await openFile(ctx.uiState.activeFile);
        }
    };
}
