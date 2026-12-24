import { API_BASE } from "./config.js";
const STARTER_API = `${API_BASE}/starter`;

const DESCRIPTIONS = {
    "package.json": "Defines project metadata, ESM module type, scripts, and dependencies.",
    ".env": "Stores environment configuration like PORT and DATA_ROOT.",
    ".env.local": "Local overrides for development (should not be committed).",
    "README.md": "Documents the project structure and how to run the API.",
    "app.js": "Hono HTTP server entry point that serves your API and public files.",
    dataStore: "Reusable JSON file CRUD helpers (resolveFile, readAll, writeAll, appendWithTSToken)."
};

const selectEl = document.getElementById("starterQuestionSelectId");
const resultCardEl = document.getElementById("starterResultCardId");
const answerValueEl = document.getElementById("starterAnswerValueId");
const answerDetailEl = document.getElementById("starterAnswerDetailId");
const createBtnEl = document.getElementById("starterCreateBtnId");
const refreshBtnEl = document.getElementById("starterRefreshBtnId");

let latestData = null;

function renderAnswer() {
    if (!latestData) return;
    const key = selectEl.value;
    const item = (latestData.items || []).find((entry) => entry.key === key);
    if (!item) return;

    const ok = Boolean(item.exists);
    resultCardEl.className = `starter-result ${ok ? "is-ok" : "is-warn"}`;
    answerValueEl.textContent = ok ? "Yes" : "Missing";
    answerDetailEl.textContent = ok
        ? `Found ${item.label} inside ${latestData.rootDir}. ${DESCRIPTIONS[key] || ""}`
        : `${item.label} is not present yet. ${DESCRIPTIONS[key] || ""}`;

    createBtnEl.hidden = ok;
    createBtnEl.textContent = `Create ${item.label}`;
    createBtnEl.disabled = false;
}

async function createSelectedItem() {
    const key = selectEl.value;
    createBtnEl.disabled = true;
    createBtnEl.textContent = `Creating ${key}...`;

    try {
        const item = (latestData?.items || []).find((entry) => entry.key === key);
        const endpoint = key === "dataStore"
            ? `${API_BASE}/dataStoreCreate`
            : item?.endpoint || `${STARTER_API}/${key}`;

        const res = await fetch(endpoint, { method: "POST" });
        const data = await res.json();
        if (!res.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${res.status}`);
        }

        document.getElementById("refreshTreeBtnId")?.click();
        await loadStarterStatus();

        if (data.path) {
            setTimeout(() => {
                const targetName = data.path.split("/").pop();
                const nodes = document.querySelectorAll("#treeContainerId [data-path], #treeContainerId .tree-item, #treeContainerId button, #treeContainerId span");
                for (const node of nodes) {
                    if (node.dataset?.path === data.path || node.textContent?.trim() === targetName) {
                        node.click();
                        break;
                    }
                }
            }, 250);
        }
    } catch (err) {
        resultCardEl.className = "starter-result is-warn";
        answerValueEl.textContent = "Error";
        answerDetailEl.textContent = err.message;
        createBtnEl.disabled = false;
    }
}

async function loadStarterStatus() {
    answerValueEl.textContent = "Checking...";
    answerDetailEl.textContent = `Fetching ${STARTER_API}`;
    resultCardEl.className = "starter-result";
    createBtnEl.hidden = true;

    try {
        const res = await fetch(STARTER_API);
        if (!res.ok) throw new Error(`HTTP ${res.status} — restart the server to pick up ${STARTER_API}.`);
        latestData = await res.json();
        renderAnswer();
    } catch (err) {
        resultCardEl.className = "starter-result is-warn";
        answerValueEl.textContent = "Error";
        answerDetailEl.textContent = err.message;
    }
}

selectEl?.addEventListener("change", renderAnswer);
createBtnEl?.addEventListener("click", createSelectedItem);
refreshBtnEl?.addEventListener("click", loadStarterStatus);
document.getElementById("refreshTreeBtnId")?.addEventListener("click", () => {
    setTimeout(loadStarterStatus, 200);
});

loadStarterStatus();
