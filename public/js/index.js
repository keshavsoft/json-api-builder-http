import { createStudioEditor } from "./editors/index.js";
import { addStudioListeners } from "./addListeners/index.js";

const els = {
    rootDirEl: document.getElementById("rootDirId"),
    folderPathInputEl: document.getElementById("folderPathInputId"),
    filePathInputEl: document.getElementById("filePathInputId"),
    templateSelectEl: document.getElementById("templateSelectId"),
    treeContainerEl: document.getElementById("treeContainerId"),
    activeFilePathEl: document.getElementById("activeFilePathId"),
    selectedFolderEl: document.getElementById("selectedFolderId"),
    targetPathEl: document.getElementById("targetPathId"),
    treeStatsEl: document.getElementById("treeStatsId"),
    editorMetaFileEl: document.getElementById("editorMetaFileId"),
    editorMetaLinesEl: document.getElementById("editorMetaLinesId"),
    apiBaseEl: document.getElementById("apiBaseId"),
    saveFileBtnEl: document.getElementById("saveFileBtnId"),
    deleteFileBtnEl: document.getElementById("deleteFileBtnId"),
    deleteFolderBtnEl: document.getElementById("deleteFolderBtnId"),
    statusEl: document.getElementById("statusId")
};

const initSplitter = () => {
    const workspace = document.getElementById("workspaceId");
    const splitter = document.getElementById("splitterId");
    if (!workspace || !splitter) return;

    splitter.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        splitter.setPointerCapture(event.pointerId);
        splitter.classList.add("is-dragging");

        const onMove = (moveEvent) => {
            const width = Math.min(Math.max(moveEvent.clientX - 12, 180), 600);
            workspace.style.gridTemplateColumns = `${width}px 8px minmax(0, 1fr)`;
        };

        const onUp = () => {
            splitter.classList.remove("is-dragging");
            splitter.removeEventListener("pointermove", onMove);
            splitter.removeEventListener("pointerup", onUp);
            splitter.removeEventListener("pointercancel", onUp);
        };

        splitter.addEventListener("pointermove", onMove);
        splitter.addEventListener("pointerup", onUp);
        splitter.addEventListener("pointercancel", onUp);
    });
};

const editor = createStudioEditor(document.getElementById("editorHostId"));
const actions = addStudioListeners({ editor, els });
initSplitter();
actions.init().catch(console.error);
