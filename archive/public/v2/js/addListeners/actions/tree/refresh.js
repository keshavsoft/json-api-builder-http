export function createRefreshTreeAction(ctx, applyTree) {
    return async () => {
        const res = await fetch("/api/tree");
        const data = await res.json();
        if (data.ok) {
            applyTree(data.tree);
            ctx.setStatus("Tree refreshed");
        }
    };
}
