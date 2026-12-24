import { getSelectedGroup } from "./renderGroup.js";
import { loadAppTemplates } from "./loadAppTemplates.js";
import { previewFile } from "./previewFile.js";

export async function placeGroup() {
    const group = getSelectedGroup();
    if (!group || !group.available) return;

    const statusEl = document.getElementById("statusTextId");
    statusEl.textContent = `Placing ${group.label}...`;

    const res = await fetch(group.endpoint, { method: "POST" });
    const data = await res.json();

    if (!res.ok || !data.ok) {
        statusEl.textContent = data.error || "Failed";
        return;
    }

    const firstFile = data.files?.[0] || "";
    await loadAppTemplates(firstFile);
    if (firstFile) await previewFile(firstFile);
    statusEl.textContent = `Placed ${group.label}`;
}
