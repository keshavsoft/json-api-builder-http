import { API_BASE } from "../../../config.js";

export function createRefreshTreeAction(ctx, applyTree) {
    return async () => {
        const res = await fetch(`${API_BASE}/tree`);
        const data = await res.json();
        if (data.ok) {
            applyTree(data.tree);
            ctx.setStatus("Tree refreshed");
        }
    };
}
