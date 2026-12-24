import { API_BASE } from "../../config.js";
import { applyStatus } from "./ui.js";

export async function runInstall() {
    const res = await fetch(`${API_BASE}/runner/install`, { method: "POST" });
    applyStatus(await res.json());
}
