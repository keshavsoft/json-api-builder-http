import bindings from "./bindings.json" with { type: "json" };
import { renderSelectedGroup } from "./actions/renderGroup.js";
import { placeGroup } from "./actions/placeGroup.js";
import { loadAppTemplates } from "./actions/loadAppTemplates.js";
import { toggleHelp } from "./actions/toggleHelp.js";

const ACTIONS = {
    renderSelectedGroup,
    placeGroup,
    loadAppTemplates: () => loadAppTemplates(),
    toggleHelp
};

export function addListeners() {
    for (const binding of bindings) {
        const handler = ACTIONS[binding.action];
        if (!handler) continue;

        if (binding.id) {
            document.getElementById(binding.id)?.addEventListener(binding.event, handler);
        } else if (binding.selector) {
            document.querySelectorAll(binding.selector).forEach((el) => {
                el.addEventListener(binding.event, handler);
            });
        }
    }
}
