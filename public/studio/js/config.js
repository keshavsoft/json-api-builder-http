const res = await fetch("/config.json");
const cfg = await res.json();

export const API_BASE = cfg.apiBase;
