import { createUiContext } from "./state/uiState.js";
import { createRenderTree } from "./tree/render.js";
import { createRefreshTreeAction } from "./tree/refresh.js";
import { createTemplateChangeAction } from "./templates/onChange.js";
import { createPopulateTemplates } from "./templates/populate.js";
import { createOpenFileAction } from "./file/open.js";
import { createFileCreateAction } from "./file/create.js";
import { createFileSaveAction } from "./file/save.js";
import { createFileDeleteAction } from "./file/delete.js";
import { createFolderCreateAction } from "./folder/create.js";
import { createFolderDeleteAction } from "./folder/delete.js";
import { createDataStoreCreateAction } from "./dataStore/create.js";
import { createInitAction } from "./init.js";

/**
 * Clean action orchestrator — every action lives in its own focused module.
 */
export function createActions({ editor, els }) {
    const ctx = createUiContext({ editor, els });

    let renderTreeRef = () => {};
    const openFile = createOpenFileAction(ctx, () => renderTreeRef);
    const { renderTree, applyTree } = createRenderTree(ctx, openFile);
    renderTreeRef = renderTree;

    const templateChangeAction = createTemplateChangeAction(ctx);
    const populateTemplates = createPopulateTemplates(ctx, templateChangeAction);

    return {
        init: createInitAction(ctx, { populateTemplates, applyTree, openFile }),
        createFolderAction: createFolderCreateAction(ctx, applyTree),
        deleteFolderAction: createFolderDeleteAction(ctx, applyTree),
        createFileAction: createFileCreateAction(ctx, applyTree),
        createDataStoreAction: createDataStoreCreateAction(ctx, applyTree),
        deleteFileAction: createFileDeleteAction(ctx, applyTree),
        refreshTreeAction: createRefreshTreeAction(ctx, applyTree),
        saveFileAction: createFileSaveAction(ctx, applyTree),
        templateChangeAction
    };
}
