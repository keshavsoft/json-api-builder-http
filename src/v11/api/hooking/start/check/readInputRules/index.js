import { mappings, rules } from "json-api-builder-input/v11";

/**
 * Step 1: Pull `app.canHook` rules and their filename mappings from json-api-builder-input/v11.
 */
export function readInputRules() {
    const target = mappings.app || "app.js";
    const canHook = rules.app?.canHook || [];
    const hookMappings = Object.fromEntries(
        canHook.map((key) => [key, mappings[key]]).filter(([, fileName]) => Boolean(fileName))
    );
    const targetFiles = Object.values(hookMappings);

    return {
        target,
        canHook,
        mappings: hookMappings,
        targetFiles
    };
}
