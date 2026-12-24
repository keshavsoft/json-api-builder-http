import { createEditor } from "../../lib/codemirror.js";

export function createStudioEditor(parent) {
    return createEditor({
        parent,
        doc: "// Select a file from the left tree, or create one using a template above.\n",
        language: "javascript"
    });
}
