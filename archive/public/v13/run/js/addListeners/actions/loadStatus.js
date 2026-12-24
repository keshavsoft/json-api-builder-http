import { API_BASE } from "../../config.js";
import { applyStatus } from "./ui.js";

export async function loadStatus() {
    const res = await fetch(`${API_BASE}/runner/status`);
    if (!res.ok) return;
    applyStatus(await res.json());
}
