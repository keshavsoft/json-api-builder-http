export function applyStatus(data) {
    const rootEl = document.getElementById("rootDirLabelId");
    const statusPill = document.getElementById("statusPillId");
    const installBtn = document.getElementById("installBtnId");
    const startBtn = document.getElementById("startBtnId");
    const stopBtn = document.getElementById("stopBtnId");
    const metaEl = document.getElementById("runnerMetaId");

    if (data.rootDir) rootEl.textContent = data.rootDir;

    const status = data.status || "idle";
    statusPill.textContent = data.pid ? `${status} (PID ${data.pid})` : status;
    statusPill.className = `status-pill is-${status}`;

    const busy = status === "running" || status === "installing";
    installBtn.disabled = busy || !data.hasPackageJson;
    startBtn.disabled = busy || !data.hasPackageJson;
    stopBtn.disabled = !busy;

    const nm = data.hasNodeModules ? "node_modules: ok" : "node_modules: missing";
    metaEl.textContent = `${data.nodeVersion || ""} · ${nm}`;
}

export function appendLog(entry) {
    const term = document.getElementById("terminalOutputId");
    const row = document.createElement("div");
    row.className = `log-line log-${entry.stream || "stdout"}`;

    const time = document.createElement("span");
    time.className = "log-time";
    time.textContent = entry.time || "";

    const msg = document.createElement("span");
    msg.textContent = entry.line || "";

    row.append(time, msg);
    term.appendChild(row);
    term.scrollTop = term.scrollHeight;
}
