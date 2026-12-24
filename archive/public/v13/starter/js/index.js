import { API_BASE } from "./config.js";
import { addListeners } from "./addListeners/index.js";
import { loadStarter } from "./addListeners/actions/loadStarter.js";

document.getElementById("apiBaseLabelId").textContent = API_BASE;
addListeners();
loadStarter();
