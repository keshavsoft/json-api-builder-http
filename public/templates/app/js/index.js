import { API_BASE } from "./config.js";
import { addListeners } from "./addListeners/index.js";
import { loadAppTemplates } from "./addListeners/actions/loadAppTemplates.js";

document.getElementById("apiBaseLabelId").textContent = API_BASE;
addListeners();
loadAppTemplates();
