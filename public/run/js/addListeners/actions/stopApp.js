import { API_BASE } from "../../config.js";
import { applyStatus } from "./ui.js";

export async function stopApp() {
    const res = await fetch(`${API_BASE}/runner/stop`, { method: "POST" });
    applyStatus(await res.json());
}
