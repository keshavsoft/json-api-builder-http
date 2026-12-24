import { API_BASE } from "./config.js";
import { addListeners } from "./addListeners/index.js";
import { loadStatus } from "./addListeners/actions/loadStatus.js";
import { connectStream } from "./addListeners/actions/connectStream.js";

document.getElementById("apiBaseLabelId").textContent = API_BASE;
addListeners();
loadStatus();
connectStream();
