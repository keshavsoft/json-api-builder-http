import { API_BASE } from "./config.js";

const rootDirLabel = document.getElementById("rootDirLabel");
const apiBaseLabel = document.getElementById("apiBaseLabel");
const statusText = document.getElementById("statusText");
const sourceTreeEl = document.getElementById("sourceTree");
const starterListEl = document.getElementById("starterList");
const previewLabel = document.getElementById("previewLabel");
const previewEditor = document.getElementById("previewEditor");
const refreshBtn = document.getElementById("refreshBtn");

apiBaseLabel.textContent = API_BASE;

function setStatus(text) {
    statusText.textContent = text;
}

function renderObjectTree(obj, container) {
    for (const [name, value] of Object.entries(obj || {})) {
        if (typeof value === "object" && value !== null) {
            const folderRow = document.createElement("div");
            folderRow.className = "tree-item tree-folder";
            folderRow.textContent = `📁 ${name}`;
            container.appendChild(folderRow);

            const children = document.createElement("div");
            children.className = "tree-children";
            renderObjectTree(value, children);
            container.appendChild(children);
        } else {
            const fileRow = document.createElement("div");
            fileRow.className = "tree-item";
            fileRow.textContent = `📄 ${name}`;
            container.appendChild(fileRow);
        }
    }
}

async function viewFile(relPath) {
    previewLabel.textContent = relPath;
    try {
        const res = await fetch(`${API_BASE}/fileRead?path=${encodeURIComponent(relPath)}`);
        const data = await res.json();
        previewEditor.value = data.ok ? data.content : `// ${data.error}`;
        setStatus(`Viewing ${relPath}`);
    } catch (err) {
        previewEditor.value = `// ${err.message}`;
    }
}

async function createItem(key) {
    setStatus(`Creating ${key}...`);
    try {
        const res = await fetch(`${API_BASE}/starter/create`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || `Failed to create ${key}`);
        setStatus(`Created ${key}`);
        await loadAll();
    } catch (err) {
        setStatus(`Error: ${err.message}`);
    }
}

function renderStarterList(items) {
    starterListEl.innerHTML = "";
    for (const item of items || []) {
        const row = document.createElement("div");
        row.className = `starter-row ${item.exists ? "present" : "missing"}`;

        const left = document.createElement("div");
        left.innerHTML = `<strong>${item.label}</strong> <span class="status-pill">${item.exists ? "Present" : "Missing"}</span>`;

        const right = document.createElement("div");
        if (item.exists && item.type !== "folder") {
            const viewBtn = document.createElement("button");
            viewBtn.type = "button";
            viewBtn.textContent = "View";
            viewBtn.addEventListener("click", () => viewFile(item.targetPath));
            right.appendChild(viewBtn);
        } else if (!item.exists) {
            const createBtn = document.createElement("button");
            createBtn.type = "button";
            createBtn.className = "primary";
            createBtn.textContent = "Create";
            createBtn.addEventListener("click", () => createItem(item.key));
            right.appendChild(createBtn);
        }

        row.appendChild(left);
        row.appendChild(right);
        starterListEl.appendChild(row);
    }
}

async function loadAll() {
    setStatus("Loading...");
    try {
        const [treeRes, starterRes] = await Promise.all([
            fetch(`${API_BASE}/tree`),
            fetch(`${API_BASE}/starter`)
        ]);
        const treeData = await treeRes.json();
        const starterData = await starterRes.json();

        if (treeData.ok) {
            rootDirLabel.textContent = treeData.rootDir;
            sourceTreeEl.innerHTML = "";
            renderObjectTree(treeData.tree, sourceTreeEl);
        }

        if (starterData.ok) {
            renderStarterList(starterData.items);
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
