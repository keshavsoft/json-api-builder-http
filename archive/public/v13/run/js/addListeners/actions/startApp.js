import { API_BASE } from "../../config.js";
import { applyStatus } from "./ui.js";

export async function startApp() {
    const res = await fetch(`${API_BASE}/runner/start`, { method: "POST" });
    applyStatus(await res.json());
}
