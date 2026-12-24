import { API_BASE } from "../../config.js";
import { previewFile } from "./previewFile.js";
import { renderSelectedGroup, setAppGroups } from "./renderGroup.js";

function renderTree(obj, container, prefix = "", selectedPath = "") {
    for (const [name, value] of Object.entries(obj || {})) {
        const fullPath = prefix ? `${prefix}/${name}` : name;
        if (typeof value === "object" && value !== null) {
            const folder = document.createElement("div");
            folder.className = "tree-item tree-folder";
            folder.textContent = `📁 ${name}`;
            container.appendChild(folder);

            const children = document.createElement("div");
            children.className = "tree-children";
            container.appendChild(children);
            renderTree(value, children, fullPath, selectedPath);
        } else {
            const file = document.createElement("div");
            file.className = `tree-item${selectedPath === fullPath ? " is-selected" : ""}`;
            file.textContent = `📄 ${name}`;
            file.addEventListener("click", () => previewFile(fullPath));
            container.appendChild(file);
        }
    }
}

export async function loadAppTemplates(selectedPath = "") {
    const rootEl = document.getElementById("rootDirLabelId");
    const treeEl = document.getElementById("treeBodyId");
    const selectEl = document.getElementById("groupSelectId");
    const statusEl = document.getElementById("statusTextId");

    statusEl.textContent = "Loading templates/app...";
    const [appRes, treeRes] = await Promise.all([
        fetch(`${API_BASE}/templates/app`),
        fetch(`${API_BASE}/tree`)
    ]);

    const appData = await appRes.json();
    const treeData = await treeRes.json();

    if (appData.rootDir) rootEl.textContent = appData.rootDir;

    const prev = selectEl.value;
    selectEl.innerHTML = "";
    for (const g of appData.groups || []) {
        const opt = document.createElement("option");
        opt.value = g.key;
        opt.textContent = `${g.label} (${g.files.length})`;
        selectEl.appendChild(opt);
    }
    if (prev) selectEl.value = prev;

    setAppGroups(appData.groups);
    renderSelectedGroup();

    treeEl.innerHTML = "";
    renderTree(treeData.tree || treeData, treeEl, "", selectedPath);
    statusEl.textContent = "Ready";
}
