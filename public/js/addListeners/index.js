import bindings from "./bindings.json" with { type: "json" };
import { createActions } from "./actions/index.js";

export function addStudioListeners({ editor, els }) {
    const actions = createActions({ editor, els });

    for (const { id, event, action } of bindings) {
        const el = document.getElementById(id);
        const handler = actions[action];
        if (el && typeof handler === "function") {
            el.addEventListener(event, handler);
        }
    }

    document.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
            event.preventDefault();
            actions.saveFileAction();
        }
    });

    return actions;
}
