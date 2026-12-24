import { API_BASE } from "./config.js";
const DATA_API = `${API_BASE}/data`;

const selectEl = document.getElementById("qaQuestionSelectId");
const resultCardEl = document.getElementById("qaResultCardId");
const answerValueEl = document.getElementById("qaAnswerValueId");
const answerDetailEl = document.getElementById("qaAnswerDetailId");
const answerListEl = document.getElementById("qaAnswerListId");
const refreshBtnEl = document.getElementById("dataQaRefreshBtnId");

let latestData = null;

function renderList(items) {
    answerListEl.innerHTML = "";
    if (!items || !items.length) return;
    for (const item of items) {
        const li = document.createElement("li");
        li.textContent = `data/${item}`;
        answerListEl.appendChild(li);
    }
}

function renderAnswer() {
    if (!latestData) return;
    const question = selectEl.value;
    resultCardEl.className = "qa-result";
    renderList([]);

    if (question === "exists") {
        const ok = Boolean(latestData.exists);
        resultCardEl.classList.add(ok ? "is-ok" : "is-warn");
        answerValueEl.textContent = ok ? "Yes" : "No";
        answerDetailEl.textContent = ok
            ? `Found data/ inside ${latestData.rootDir}`
            : `data/ folder is missing inside ${latestData.rootDir}`;
        return;
    }

    if (question === "count") {
        const total = Number(latestData.totalFiles ?? 0);
        const ok = Boolean(latestData.exists) && total > 0;
        resultCardEl.classList.add(ok ? "is-ok" : "is-warn");
        answerValueEl.textContent = String(total);
        answerDetailEl.textContent = !latestData.exists
            ? "data/ folder does not exist yet."
            : `${latestData.jsonFiles?.length ?? 0} JSON file(s), ${latestData.nonJsonFiles?.length ?? 0} non-JSON file(s).`;
        renderList([...(latestData.jsonFiles || []), ...(latestData.nonJsonFiles || [])]);
        return;
    }

    if (question === "onlyJson") {
        if (!latestData.exists) {
            resultCardEl.classList.add("is-warn");
            answerValueEl.textContent = "No data/";
            answerDetailEl.textContent = "Create data/ first to check its files.";
            return;
        }
        const ok = Boolean(latestData.onlyJson);
        resultCardEl.classList.add(ok ? "is-ok" : "is-warn");
        answerValueEl.textContent = ok ? "Yes" : "No";
        answerDetailEl.textContent = ok
            ? "Every file inside data/ is a .json file."
            : `Found ${latestData.nonJsonFiles.length} non-JSON file(s) inside data/:`;
        renderList(ok ? latestData.jsonFiles : latestData.nonJsonFiles);
    }
}

async function loadData() {
    answerValueEl.textContent = "Checking...";
    answerDetailEl.textContent = `Fetching ${DATA_API}`;
    resultCardEl.className = "qa-result";
    renderList([]);

    try {
        const res = await fetch(DATA_API);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        latestData = await res.json();
        renderAnswer();
    } catch (err) {
        resultCardEl.className = "qa-result is-warn";
        answerValueEl.textContent = "Error";
        answerDetailEl.textContent = `Failed to load ${DATA_API}: ${err.message}`;
    }
}

selectEl?.addEventListener("change", renderAnswer);
refreshBtnEl?.addEventListener("click", loadData);
document.getElementById("refreshTreeBtnId")?.addEventListener("click", () => {
    setTimeout(loadData, 200);
});

loadData();
