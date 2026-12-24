import { previewFile } from "./previewFile.js";

let appGroups = [];

export function setAppGroups(groups) {
    appGroups = groups || [];
}

export function getSelectedGroup() {
    const selectEl = document.getElementById("groupSelectId");
    return appGroups.find((g) => g.key === selectEl.value) || null;
}

export function renderSelectedGroup() {
    const group = getSelectedGroup();
    const listEl = document.getElementById("tplListId");
    const placeBtn = document.getElementById("placeGroupBtnId");

    listEl.innerHTML = "";
    if (!group) return;

    placeBtn.disabled = !group.available;
    placeBtn.textContent = group.exists ? "Re-Place" : "Place";

    if (!group.available || !group.files?.length) {
        const note = document.createElement("div");
        note.className = "empty-note";
        note.textContent = `${group.label} templates are not defined in json-api-builder-input yet.`;
        listEl.appendChild(note);
        return;
    }

    for (const file of group.files) {
        const card = document.createElement("div");
        card.className = "tpl-card";
        card.addEventListener("click", () => previewFile(file));

        const name = document.createElement("span");
        name.className = "name";
        name.textContent = file;

        const pill = document.createElement("span");
        pill.className = `pill${group.exists ? " ok" : ""}`;
        pill.textContent = group.exists ? "On Disk" : "Ready";

        card.append(name, pill);
        listEl.appendChild(card);
    }
}
