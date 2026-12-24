import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { getRootDir } from "../../config.js";

const MAX_LOGS = 500;
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const state = {
    proc: null,
    task: null,
    pid: null,
    status: "idle",
    exitCode: null,
    logs: [],
    clients: new Set()
};

function broadcast(eventName, payload) {
    const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of state.clients) {
        try {
            res.write(data);
        } catch {
            state.clients.delete(res);
        }
    }
}

export function getRunnerStatus() {
    const rootDir = getRootDir();
    return {
        ok: true,
        rootDir,
        nodeVersion: process.version,
        hasNodeModules: fs.existsSync(path.join(rootDir, "node_modules")),
        hasPackageJson: fs.existsSync(path.join(rootDir, "package.json")),
        hasAppJs: fs.existsSync(path.join(rootDir, "app.js")),
        status: state.status,
        task: state.task,
        pid: state.pid,
        exitCode: state.exitCode
    };
}

export function pushLog(stream, text) {
    const lines = String(text).replace(/\r\n/g, "\n").split("\n");
    for (const line of lines) {
        if (!line) continue;
        const entry = {
            time: new Date().toLocaleTimeString(),
            stream,
            line
        };
        state.logs.push(entry);
        if (state.logs.length > MAX_LOGS) {
            state.logs.shift();
        }
        broadcast("log", entry);
    }
}

export function getLogs() {
    return state.logs;
}

export function clearLogs() {
    state.logs = [];
    broadcast("clear", { ok: true });
}

export function addSseClient(res) {
    state.clients.add(res);
    return () => state.clients.delete(res);
}

function updateStatus(nextStatus, extra = {}) {
    state.status = nextStatus;
    broadcast("status", { ...getRunnerStatus(), ...extra });
}

export function runNpmCommand(task, args) {
    if (state.proc) {
        return { ok: false, error: `Another task is already running (${state.task}, PID ${state.pid}). Stop it first.` };
    }

    const rootDir = getRootDir();
    if (!fs.existsSync(path.join(rootDir, "package.json"))) {
        return { ok: false, error: "package.json not found in target directory." };
    }

    pushLog("system", `> ${npmCmd} ${args.join(" ")}  (cwd: ${rootDir})`);

    let child;
    try {
        child = spawn(npmCmd, args, {
            cwd: rootDir,
            env: process.env,
            shell: isWin,
            windowsHide: true
        });
    } catch (err) {
        pushLog("stderr", `Spawn error: ${err.message}`);
        updateStatus("error");
        return { ok: false, error: err.message, ...getRunnerStatus() };
    }

    state.proc = child;
    state.task = task;
    state.pid = child.pid;
    state.exitCode = null;
    updateStatus(task === "install" ? "installing" : "running");

    child.stdout.on("data", (chunk) => pushLog("stdout", chunk.toString("utf8")));
    child.stderr.on("data", (chunk) => pushLog("stderr", chunk.toString("utf8")));

    child.on("error", (err) => {
        pushLog("stderr", `Process error: ${err.message}`);
        state.proc = null;
        state.task = null;
        state.pid = null;
        updateStatus("error");
    });

    child.on("close", (code) => {
        state.exitCode = code;
        pushLog("system", `[${task}] exited with code ${code}`);
        state.proc = null;
        state.task = null;
        state.pid = null;
        updateStatus(code === 0 ? "stopped" : "error");
    });

    return { ok: true, ...getRunnerStatus() };
}

export function stopActiveProcess() {
    if (!state.proc || !state.pid) {
        return { ok: true, message: "No active process.", ...getRunnerStatus() };
    }

    const pid = state.pid;
    pushLog("system", `Stopping process PID ${pid}...`);

    if (isWin) {
        spawn("taskkill", ["/pid", String(pid), "/T", "/F"], { windowsHide: true });
    } else {
        try {
            state.proc.kill("SIGTERM");
        } catch {
            // already exited
        }
    }

    return { ok: true, stoppingPid: pid, ...getRunnerStatus() };
}

process.on("SIGINT", () => {
    stopActiveProcess();
    process.exit(0);
});
process.on("SIGTERM", () => {
    stopActiveProcess();
    process.exit(0);
});
