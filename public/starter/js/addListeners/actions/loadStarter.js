import { API_BASE } from "../../config.js";
import { createItem } from "./createItem.js";

function renderTree(obj, container, selectedPath = "") {
    for (const [name, value] of Object.entries(obj || {})) {
        if (typeof value === "object" && value !== null) {
            const folderRow = document.createElement("div");
            folderRow.className = "tree-item tree-folder";
            folderRow.textContent = `📁 ${name}`;
            container.appendChild(folderRow);

            const children = document.createElement("div");
            children.className = "tree-children";
            container.appendChild(children);
            renderTree(value, children, selectedPath);
        } else {
            const fileRow = document.createElement("div");
            const isSelected = selectedPath === name;
            fileRow.className = `tree-item${isSelected ? " is-selected" : ""}`;
            fileRow.textContent = `📄 ${name}`;
            container.appendChild(fileRow);
        }
    }
}

function renderStarterList(items, container) {
    container.innerHTML = "";
    for (const item of items || []) {
        const row = document.createElement("div");
        row.className = "starter-row";

        const label = document.createElement("span");
        label.className = "name";
        label.textContent = item.label;
        row.appendChild(label);

        if (item.exists) {
            const ok = document.createElement("span");
            ok.className = "status-ok";
            ok.textContent = "Exists";
            row.appendChild(ok);
        } else {
            const btn = document.createElement("button");
            btn.className = "primary";
            btn.textContent = "Create";
            btn.addEventListener("click", () => createItem(item));
            row.appendChild(btn);
        }

        container.appendChild(row);
    }
}

export async function loadStarter(selectedPath = "") {
    const statusEl = document.getElementById("statusTextId");
    const rootEl = document.getElementById("rootDirLabelId");
    const treeEl = document.getElementById("sourceTreeId");
    const listEl = document.getElementById("starterListId");

    statusEl.textContent = "Loading starter status...";
    const [starterRes, treeRes] = await Promise.all([
        fetch(`${API_BASE}/starter`),
        fetch(`${API_BASE}/tree`)
    ]);

    const starterData = await starterRes.json();
    const treeData = await treeRes.json();

    if (starterData.rootDir) rootEl.textContent = starterData.rootDir;

    treeEl.innerHTML = "";
    renderTree(treeData.tree || treeData, treeEl, selectedPath);
    renderStarterList(starterData.items, listEl);
    statusEl.textContent = "Ready";
}
