import { API_BASE } from "./config.js";

const rootDirLabel = document.getElementById("rootDirLabel");
const apiBaseLabel = document.getElementById("apiBaseLabel");
const statusText = document.getElementById("statusText");
const sourceTreeEl = document.getElementById("sourceTree");
const endpointsTreeEl = document.getElementById("endpointsTree");
const selectedFileLabel = document.getElementById("selectedFileLabel");
const selectedEditor = document.getElementById("selectedEditor");
const refreshBtn = document.getElementById("refreshBtn");

apiBaseLabel.textContent = API_BASE;

function setStatus(text) {
    statusText.textContent = text;
}

function renderObjectTree(obj, container, onFileClick) {
    const entries = Object.entries(obj || {});
    if (entries.length === 0) {
        container.innerHTML = `<div class="empty">No files found.</div>`;
        return;
    }

    for (const [name, value] of entries) {
        if (typeof value === "object" && value !== null) {
            const folderRow = document.createElement("div");
            folderRow.className = "tree-item tree-folder";
            folderRow.textContent = `📁 ${name}`;
            container.appendChild(folderRow);

            const children = document.createElement("div");
            children.className = "tree-children";
            renderObjectTree(value, children, onFileClick);
            container.appendChild(children);
        } else {
            const fileRow = document.createElement("div");
            fileRow.className = "tree-item";
            fileRow.textContent = `📄 ${name}`;
            if (onFileClick) {
                fileRow.dataset.path = value;
                fileRow.addEventListener("click", () => onFileClick(value, fileRow));
            }
            container.appendChild(fileRow);
        }
    }
}

async function selectEndpointFile(relPath, rowEl) {
    endpointsTreeEl.querySelectorAll(".tree-item.active").forEach((el) => el.classList.remove("active"));
    rowEl.classList.add("active");
    selectedFileLabel.textContent = relPath;

    try {
        const res = await fetch(`${API_BASE}/fileRead?path=${encodeURIComponent(relPath)}`);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || `Failed to read ${relPath}`);
        selectedEditor.value = data.content;
        setStatus(`Opened ${relPath}`);
    } catch (err) {
        selectedEditor.value = `// ${err.message}`;
        setStatus(err.message);
    }
}

async function loadAll() {
    setStatus("Loading...");
    try {
        const [treeRes, checkRes] = await Promise.all([
            fetch(`${API_BASE}/tree`),
            fetch(`${API_BASE}/hooking/end/check`)
        ]);
        const treeData = await treeRes.json();
        const checkData = await checkRes.json();

        if (treeData.ok) {
            rootDirLabel.textContent = treeData.rootDir;
            sourceTreeEl.innerHTML = "";
            renderObjectTree(treeData.tree, sourceTreeEl);
        }

        if (checkData.ok) {
            endpointsTreeEl.innerHTML = "";
            renderObjectTree(checkData.filteredTree, endpointsTreeEl, selectEndpointFile);
        }

        setStatus("Ready");
    } catch (err) {
        setStatus(`Error: ${err.message}`);
    }
}

const helpTimers = new Map();

document.querySelectorAll(".help-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const paneId = btn.dataset.helpPane;
        const pane = document.getElementById(paneId);
        if (!pane) return;

        pane.classList.add("show-help");
        if (helpTimers.has(paneId)) clearTimeout(helpTimers.get(paneId));
        helpTimers.set(
            paneId,
            setTimeout(() => {
                pane.classList.remove("show-help");
                helpTimers.delete(paneId);
            }, 2500)
        );
    });
});

refreshBtn.addEventListener("click", loadAll);

loadAll();
