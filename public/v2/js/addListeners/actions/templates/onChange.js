export function createTemplateChangeAction(ctx) {
    return () => {
        const selectedKey = ctx.els.templateSelectEl.value;
        const meta = ctx.getTemplates().find((t) => t.key === selectedKey);
        if (meta && !ctx.els.filePathInputEl.value.trim()) {
            ctx.els.filePathInputEl.placeholder = ctx.uiState.selectedFolder
                ? `${ctx.uiState.selectedFolder}/${meta.defaultName}`
                : meta.defaultName;
        }
    };
}
