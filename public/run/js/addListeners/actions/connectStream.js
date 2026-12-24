import { API_BASE } from "../../config.js";
import { appendLog, applyStatus } from "./ui.js";

export function connectStream() {
    const es = new EventSource(`${API_BASE}/runner/stream`);
    es.addEventListener("status", (ev) => {
        applyStatus(JSON.parse(ev.data));
    });
    es.addEventListener("log", (ev) => {
        appendLog(JSON.parse(ev.data));
    });
    es.addEventListener("clear", () => {
        document.getElementById("terminalOutputId").innerHTML = "";
    });
    return es;
}
