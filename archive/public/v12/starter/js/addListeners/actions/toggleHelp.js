export function toggleHelp(event) {
    const paneId = event.currentTarget?.dataset?.helpPane;
    const pane = paneId ? document.getElementById(paneId) : null;
    if (pane) pane.classList.toggle("show-help");
}
