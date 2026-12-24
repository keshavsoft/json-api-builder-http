/**
 * Step 3: Compare the actual files found in the project tree against the target filenames from input.
 */
export function compareMatches(projectFiles, targetFiles) {
    const targetSet = new Set(targetFiles);
    return projectFiles.filter((item) => targetSet.has(item.file));
}
