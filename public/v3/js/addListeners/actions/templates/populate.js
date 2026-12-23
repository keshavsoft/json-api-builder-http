export function createPopulateTemplates(ctx, onTemplateChange) {
    return (items) => {
        ctx.setTemplates(items);
        ctx.els.templateSelectEl.replaceChildren();

        const groups = new Map();
        for (const item of items) {
            if (!groups.has(item.group)) groups.set(item.group, []);
            groups.get(item.group).push(item);
        }

        for (const [groupName, groupItems] of groups.entries()) {
            const optgroup = document.createElement("optgroup");
            optgroup.label = groupName;
            for (const item of groupItems) {
                const option = document.createElement("option");
                option.value = item.key;
                option.textContent = item.label;
                optgroup.append(option);
            }
            ctx.els.templateSelectEl.append(optgroup);
        }

        onTemplateChange();
    };
}
