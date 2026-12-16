/**
 * Per-User Activity Log & Owner-Scoped Undo / Redo Engine
 * Tracks every mutation performed by the current reviewer for traceback and
 * deterministic undo/redo, persisting to the client cookie on every step.
 */
(function () {
  "use strict";

  function createActivityUndo(appState, callbacks) {
    function getUndoableIndex() {
      for (let i = 0; i < appState.activity.length; i++) {
        const entry = appState.activity[i];
        if (!entry.undone && entry.undoEvent) return i;
      }
      return -1;
    }

    function getRedoableIndex() {
      // Most recently undone action (highest index among contiguous undone entries from top)
      let idx = -1;
      for (let i = 0; i < appState.activity.length; i++) {
        const entry = appState.activity[i];
        if (entry.undone && entry.redoEvent) {
          idx = i;
        } else if (!entry.undone) {
          break;
        }
      }
      return idx;
    }

    function record(entry) {
      // Clear any top undone entries when a brand-new action branches history
      appState.activity = appState.activity.filter((e) => !e.undone);
      appState.activity.unshift({
        id: `act_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        action: entry.action,
        summary: entry.summary,
        threadId: entry.threadId || "",
        threadCode: entry.threadCode || "",
        page: entry.page || 1,
        ts: new Date().toISOString(),
        undone: false,
        undoEvent: entry.undoEvent || null,
        redoEvent: entry.redoEvent || null,
      });
      if (appState.activity.length > 100) {
        appState.activity.length = 100;
      }
      render();
      window.ReviewApp.cookieStore.saveState(appState);
    }

    function undo() {
      const idx = getUndoableIndex();
      if (idx === -1) return false;
      const entry = appState.activity[idx];
      entry.undone = true;
      callbacks.onApplyLocalAndEnqueue(entry.undoEvent.type, entry.undoEvent.payload, `Undid: ${entry.summary}`);
      render();
      window.ReviewApp.cookieStore.saveState(appState);
      return true;
    }

    function redo() {
      const idx = getRedoableIndex();
      if (idx === -1) return false;
      const entry = appState.activity[idx];
      entry.undone = false;
      callbacks.onApplyLocalAndEnqueue(entry.redoEvent.type, entry.redoEvent.payload, `Redid: ${entry.summary}`);
      render();
      window.ReviewApp.cookieStore.saveState(appState);
      return true;
    }

    function updateButtons() {
      const canUndo = getUndoableIndex() !== -1;
      const canRedo = getRedoableIndex() !== -1;
      for (const id of ["undo-btn", "activity-undo-btn"]) {
        const el = document.getElementById(id);
        if (el) el.disabled = !canUndo;
      }
      for (const id of ["redo-btn", "activity-redo-btn"]) {
        const el = document.getElementById(id);
        if (el) el.disabled = !canRedo;
      }
      const badge = document.getElementById("activity-count");
      if (badge) badge.textContent = String(appState.activity.length);
    }

    function render() {
      updateButtons();
      const list = document.getElementById("activity-list");
      const empty = document.getElementById("activity-empty");
      if (!list || !empty) return;

      if (!appState.activity.length) {
        list.innerHTML = "";
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      const esc = window.ClientCompilerEngine.escapeHtml;

      list.innerHTML = appState.activity
        .map((item) => {
          const tsShort = (item.ts || "").replace("T", " ").slice(0, 19);
          const statusLabel = item.undone ? " (undone)" : "";
          const jumpHtml = item.threadId
            ? `<button type="button" class="link-btn" data-trace-thread="${esc(item.threadId)}" data-trace-page="${Number(item.page || 1)}">Traceback p.${Number(item.page || 1)}</button>`
            : "";
          return `
            <div class="activity-item ${item.undone ? "is-undone" : ""}">
              <div class="activity-item-top">
                <span class="activity-action">${esc(item.action)}${statusLabel}</span>
                <span class="comment-time">${esc(tsShort)}</span>
              </div>
              <div class="activity-summary">${esc(item.summary)}</div>
              <div class="activity-item-top">
                <span class="mono-meta">${esc(item.threadCode || "")}</span>
                ${jumpHtml}
              </div>
            </div>
          `;
        })
        .join("");

      list.querySelectorAll("[data-trace-thread]").forEach((btn) => {
        btn.addEventListener("click", () => {
          callbacks.onTraceback(btn.dataset.traceThread, Number(btn.dataset.tracePage || 1));
        });
      });
    }

    return { record, undo, redo, render, updateButtons };
  }

  window.ReviewApp.createActivityUndo = createActivityUndo;
})();
