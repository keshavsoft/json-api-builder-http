import { API_BASE } from "../../config.js";
import { applyStatus } from "./ui.js";

export async function clearLogs() {
    const res = await fetch(`${API_BASE}/runner/clear`, { method: "POST" });
    applyStatus(await res.json());
}
