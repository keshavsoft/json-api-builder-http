import { API_BASE } from "./config.js";

const rootDirLabel = document.getElementById("rootDirLabel");
const apiBaseLabel = document.getElementById("apiBaseLabel");
const statusText = document.getElementById("statusText");
const sourceTreeEl = document.getElementById("sourceTree");
const hookableTreeEl = document.getElementById("hookableTree");
const helpHookableEl = document.getElementById("helpHookable");
const helpAppEl = document.getElementById("helpApp");
const helpSelectedEl = document.getElementById("helpSelected");
const appFileLabel = document.getElementById("appFileLabel");
const appEditor = document.getElementById("appEditor");
const selectedFileLabel = document.getElementById("selectedFileLabel");
const selectedEditor = document.getElementById("selectedEditor");
const hookBtn = document.getElementById("hookBtn");
const refreshBtn = document.getElementById("refreshBtn");

apiBaseLabel.textContent = API_BASE;

let selectedHookPath = null;
let targetAppFile = "app.js";

function setStatus(text) {
    statusText.textContent = text;
}

function renderSourceTree(tree) {
    sourceTreeEl.innerHTML = "";
    const renderObject = (obj, container) => {
        for (const [name, value] of Object.entries(obj || {})) {
            if (typeof value === "object" && value !== null) {
                const folderRow = document.createElement("div");
                folderRow.className = "tree-item tree-folder";
                folderRow.textContent = `📁 ${name}`;
                container.appendChild(folderRow);

                const children = document.createElement("div");
                children.className = "tree-children";
                renderObject(value, children);
                container.appendChild(children);
            } else {
                const fileRow = document.createElement("div");
                fileRow.className = "tree-item";
                fileRow.textContent = `📄 ${name}`;
                container.appendChild(fileRow);
            }
        }
    };
    renderObject(tree, sourceTreeEl);
}

function renderHookableTree(filteredTree) {
    hookableTreeEl.innerHTML = "";
    const children = filteredTree?.children || [];
    if (children.length === 0) {
        hookableTreeEl.innerHTML = `<div class="empty">No matching hookable files found in root or immediate folders.</div>`;
        return;
    }

    const createFileRow = (fileNode) => {
        const row = document.createElement("div");
        row.className = "tree-item";
        row.textContent = `📄 ${fileNode.name}`;
        row.dataset.path = fileNode.path;
        row.addEventListener("click", () => selectHookableFile(fileNode.path, row));
        return row;
    };

    for (const item of children) {
        if (item.type === "folder") {
            const folderRow = document.createElement("div");
            folderRow.className = "tree-item tree-folder";
            folderRow.textContent = `📁 ${item.name}`;
            hookableTreeEl.appendChild(folderRow);

            const sub = document.createElement("div");
            sub.className = "tree-children";
            (item.children || []).forEach((fileNode) => sub.appendChild(createFileRow(fileNode)));
            hookableTreeEl.appendChild(sub);
        } else {
            hookableTreeEl.appendChild(createFileRow(item));
        }
    }
}

async function readFileContent(relPath) {
    const res = await fetch(`${API_BASE}/fileRead?path=${encodeURIComponent(relPath)}`);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || `Failed to read ${relPath}`);
    return data.content;
}

async function selectHookableFile(relPath, rowEl) {
    hookableTreeEl.querySelectorAll(".tree-item.active").forEach((el) => el.classList.remove("active"));
    rowEl.classList.add("active");
    selectedHookPath = relPath;
    selectedFileLabel.textContent = relPath;
    hookBtn.disabled = false;

    try {
        selectedEditor.value = await readFileContent(relPath);
        setStatus(`Previewing ${relPath}`);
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
            fetch(`${API_BASE}/hooking/start/check`)
        ]);
        const treeData = await treeRes.json();
        const checkData = await checkRes.json();

        if (treeData.ok) {
            rootDirLabel.textContent = treeData.rootDir;
            renderSourceTree(treeData.tree);
        }

        if (checkData.ok) {
            targetAppFile = checkData.target || "app.js";
            appFileLabel.textContent = `${targetAppFile} (target)`;
            const targets = (checkData.fromInput?.targetFiles || []).join(", ");
            helpHookableEl.textContent = `These are only the matching files (${targets}) found in root and immediate folders.`;
            helpAppEl.textContent = `This is ${targetAppFile} in the project root — the target file that gets hooked.`;
            helpSelectedEl.textContent = `This is the selected hookable file (${targets}) ready to be hooked into ${targetAppFile}.`;
            renderHookableTree(checkData.filteredTree);
        }

        try {
            appEditor.value = await readFileContent(targetAppFile);
        } catch (err) {
            appEditor.value = `// Could not load ${targetAppFile}: ${err.message}`;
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

hookBtn.addEventListener("click", () => {
    if (!selectedHookPath) return;
    setStatus(`Hook action not wired yet for ${selectedHookPath} → ${targetAppFile}`);
});

refreshBtn.addEventListener("click", loadAll);

loadAll();
