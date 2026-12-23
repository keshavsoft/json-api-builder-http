export function createTemplateChangeAction(ctx) {
    return () => {
        const selectedKey = ctx.els.templateSelectEl.value;
        ctx.setStatus(`Template selected: ${selectedKey} (content only)`);
    };
}
