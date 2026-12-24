import { API_BASE } from "../../config.js";
import { loadStarter } from "./loadStarter.js";

export async function createItem(item) {
    const statusEl = document.getElementById("statusTextId");
    const previewLabelEl = document.getElementById("previewLabelId");
    const previewEditorEl = document.getElementById("previewEditorId");

    statusEl.textContent = `Creating ${item.label}...`;
    const endpoint = item.endpoint || `${API_BASE}/starter/${item.key}`;
    const res = await fetch(endpoint, { method: "POST" });
    const data = await res.json();

    if (!data.ok) {
        statusEl.textContent = data.error || "Failed";
        return;
    }

    if (data.content !== undefined) {
        previewLabelEl.textContent = data.path;
        previewEditorEl.textContent = data.content;
    } else {
        previewLabelEl.textContent = data.path;
        previewEditorEl.textContent = `// Created folder: ${data.path}/`;
    }

    await loadStarter(data.path);
    statusEl.textContent = `Created ${data.path}`;
}
