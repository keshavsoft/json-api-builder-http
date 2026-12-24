import { API_BASE } from "../../config.js";

export async function previewFile(filePath) {
    const titleEl = document.getElementById("previewTitleId");
    const bodyEl = document.getElementById("previewBodyId");
    const statusEl = document.getElementById("statusTextId");

    titleEl.textContent = filePath;
    statusEl.textContent = `Reading ${filePath}...`;

    const res = await fetch(`${API_BASE}/fileRead?path=${encodeURIComponent(filePath)}`);
    if (!res.ok) {
        bodyEl.textContent = `// ${filePath} is not on disk yet. Click "Place" to create it.`;
        statusEl.textContent = "Ready";
        return;
    }

    const data = await res.json();
    bodyEl.textContent = data.content ?? "";
    statusEl.textContent = `Opened ${filePath}`;
}
