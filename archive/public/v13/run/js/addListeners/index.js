import bindings from "./bindings.json" with { type: "json" };
import { runInstall } from "./actions/runInstall.js";
import { startApp } from "./actions/startApp.js";
import { stopApp } from "./actions/stopApp.js";
import { clearLogs } from "./actions/clearLogs.js";
import { toggleHelp } from "./actions/toggleHelp.js";

const ACTIONS = {
    runInstall,
    startApp,
    stopApp,
    clearLogs,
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
