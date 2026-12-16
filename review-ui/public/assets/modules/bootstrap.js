/**
 * Application Bootstrap Module
 * Connects client cookie state, 3s event bundler / 5s sync engine, PDF.js viewer,
 * 3-part comment monitor, and per-user activity log / undo-redo.
 */
(function () {
  "use strict";

  function showToast(message, isError = false) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = `toast${isError ? " is-error" : ""}`;
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function safeUserSlug(name) {
    return (name || "reviewer").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "").slice(0, 24) || "reviewer";
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  async function bootstrap(manifest) {
    const params = new URLSearchParams(window.location.search);
    const urlWorkspace = params.get("workspace");
    const urlDoc = params.get("doc");

    const saved = window.ReviewApp.cookieStore.loadState(
      urlWorkspace || "pattern-recognition-thesis",
      urlDoc || manifest.defaultPdf || "report.pdf"
    );
    if (urlWorkspace) saved.viewer.workspaceId = urlWorkspace;
    if (urlDoc) saved.viewer.docName = urlDoc;

    const appState = {
      user: saved.user,
      phase: saved.phase,
      viewer: saved.viewer,
      activity: saved.activity,
      syncConfig: manifest.syncConfig || { bundleWindowMs: 3000, pollIntervalMs: 5000 },
      pdfs: manifest.pdfs || [],
      threads: [],
    };

    // Populate topbar controls from restored cookie state
    const docSelect = document.getElementById("doc-select");
    const wsInput = document.getElementById("workspace-input");
    const reviewerNameLabel = document.getElementById("reviewer-name-label");
    const reviewerPhaseLabel = document.getElementById("reviewer-phase-label");

    function renderDocSelector() {
      docSelect.innerHTML = (appState.pdfs || [])
        .map((p) => `<option value="${window.ClientCompilerEngine.escapeHtml(p.name)}">${window.ClientCompilerEngine.escapeHtml(p.name)}</option>`)
        .join("");
      if (!appState.pdfs.some((p) => p.name === appState.viewer.docName) && appState.pdfs.length) {
        appState.viewer.docName = appState.pdfs[0].name;
      }
      docSelect.value = appState.viewer.docName;
    }

    function renderReviewerChip() {
      reviewerNameLabel.textContent = `@${appState.user.name}`;
      reviewerPhaseLabel.textContent = appState.phase;
    }

    renderDocSelector();
    renderReviewerChip();
    wsInput.value = appState.viewer.workspaceId;
    document.querySelectorAll(".filter-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.filter === appState.viewer.filter);
    });

    // Apply optimistic local state mutations for snappy UX & Undo/Redo
    function applyLocalMutation(type, payload) {
      const threads = appState.threads;
      const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

      if (type === "CREATE_THREAD") {
        const existing = threads.find((t) => t.id === payload.id);
        if (!existing) {
          threads.push({
            id: payload.id,
            workspaceId: appState.viewer.workspaceId,
            docName: payload.docName,
            page: payload.page,
            positionCode: payload.positionCode,
            threadCode: payload.threadCode,
            rects: payload.rects,
            quoteText: payload.quoteText,
            color: payload.color,
            content: payload.content,
            resolved: false,
            changesOverview: payload.changesOverview || "",
            authorId: appState.user.id,
            authorName: appState.user.name,
            createdAt: payload.createdAt || nowIso,
            updatedAt: nowIso,
            comments: [],
          });
        }
      } else if (type === "EDIT_THREAD") {
        const t = threads.find((x) => x.id === payload.threadId);
        if (t) t.content = payload.content;
      } else if (type === "COLOR_THREAD") {
        const t = threads.find((x) => x.id === payload.threadId);
        if (t) t.color = payload.color;
      } else if (type === "TOGGLE_RESOLVE") {
        const t = threads.find((x) => x.id === payload.threadId);
        if (t) t.resolved = Boolean(payload.resolved);
      } else if (type === "UPDATE_CHANGES_OVERVIEW") {
        const t = threads.find((x) => x.id === payload.threadId);
        if (t) t.changesOverview = payload.changesOverview || "";
      } else if (type === "ERASE_THREAD") {
        appState.threads = threads.filter((x) => x.id !== payload.threadId);
      } else if (type === "RESTORE_THREAD") {
        if (payload._restoreSnapshot && !threads.some((x) => x.id === payload.threadId)) {
          threads.push(payload._restoreSnapshot);
        }
      } else if (type === "ADD_COMMENT") {
        const t = threads.find((x) => x.id === payload.threadId);
        if (t && !t.comments.some((c) => c.id === payload.id)) {
          t.comments.push({
            id: payload.id,
            threadId: payload.threadId,
            content: payload.content,
            authorId: appState.user.id,
            authorName: appState.user.name,
            createdAt: payload.createdAt || nowIso,
            updatedAt: nowIso,
          });
        }
      } else if (type === "EDIT_COMMENT") {
        for (const t of threads) {
          const c = (t.comments || []).find((x) => x.id === payload.commentId);
          if (c) c.content = payload.content;
        }
      } else if (type === "ERASE_COMMENT") {
        for (const t of threads) {
          t.comments = (t.comments || []).filter((x) => x.id !== payload.commentId);
        }
      } else if (type === "RESTORE_COMMENT") {
        const t = threads.find((x) => x.id === payload.threadId);
        if (t && payload._restoreComment && !t.comments.some((c) => c.id === payload.commentId)) {
          t.comments.push(payload._restoreComment);
        }
      }
    }

    let pdfViewer = null;
    let commentMonitor = null;
    let activityUndo = null;
    let syncEngine = null;

    function refreshViews(isBackground = false) {
      commentMonitor.render({ isBackground });
      pdfViewer.renderHighlights();
      activityUndo.render();
    }

    syncEngine = window.ReviewApp.createSyncEngine(appState, {
      onToast: showToast,
      onSnapshot: (snapshot, meta) => {
        if (Array.isArray(meta.pdfs) && meta.pdfs.length) {
          const prevMeta = appState.pdfs.find((p) => p.name === appState.viewer.docName);
          appState.pdfs = meta.pdfs;
          renderDocSelector();
          const nextMeta = appState.pdfs.find((p) => p.name === appState.viewer.docName);
          if (nextMeta && prevMeta && nextMeta.hash !== prevMeta.hash) {
            pdfViewer.loadPdf(nextMeta, { force: true, skipRestoreScroll: true });
            showToast(`Reloaded updated PDF: ${nextMeta.name}`);
          }
        }
        // Only overwrite local threads when no local bundle is waiting to flush
        if (!syncEngine.hasPending()) {
          appState.threads = snapshot.threads || [];
          refreshViews(meta.source === "poll-5s");
        }
      },
    });

    activityUndo = window.ReviewApp.createActivityUndo(appState, {
      onApplyLocalAndEnqueue: (type, payload, toastMsg) => {
        applyLocalMutation(type, payload);
        // Strip internal restore helper before sending over wire
        const wirePayload = { ...payload };
        delete wirePayload._restoreSnapshot;
        delete wirePayload._restoreComment;
        syncEngine.enqueueEvent(type, wirePayload);
        refreshViews(false);
        showToast(toastMsg);
      },
      onTraceback: (threadId, page) => {
        pdfViewer.focusThreadHighlight(threadId);
        commentMonitor.focusThreadCard(threadId);
        if (!appState.threads.some((t) => t.id === threadId)) {
          pdfViewer.scrollToPage(page, true);
          showToast("Thread was erased; jumped to its PDF page.");
        }
      },
    });

    pdfViewer = window.ReviewApp.createPdfViewer(appState, {
      onHighlightClick: (threadId) => {
        pdfViewer.focusThreadHighlight(threadId);
        commentMonitor.focusThreadCard(threadId);
        window.ReviewApp.cookieStore.saveState(appState);
      },
      onCreateThread: (draft) => {
        const id = makeId("thr");
        const createdAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
        const threadCode = `${safeUserSlug(appState.user.name)}:${draft.positionCode}:${createdAt}`;
        const payload = {
          id,
          docName: appState.viewer.docName,
          page: draft.page,
          positionCode: draft.positionCode,
          threadCode,
          rects: draft.rects,
          quoteText: draft.quoteText,
          color: draft.color,
          content: draft.content,
          changesOverview: draft.changesOverview,
          createdAt,
        };
        applyLocalMutation("CREATE_THREAD", payload);
        const snapshotClone = JSON.parse(JSON.stringify(appState.threads.find((t) => t.id === id)));
        syncEngine.enqueueEvent("CREATE_THREAD", payload);
        activityUndo.record({
          action: "CREATE_THREAD",
          summary: `Created thread on p.${draft.page}: "${draft.content.slice(0, 42)}"`,
          threadId: id,
          threadCode,
          page: draft.page,
          undoEvent: { type: "ERASE_THREAD", payload: { threadId: id } },
          redoEvent: { type: "RESTORE_THREAD", payload: { threadId: id, _restoreSnapshot: snapshotClone } },
        });
        appState.viewer.activeThreadId = id;
        refreshViews(false);
        commentMonitor.focusThreadCard(id);
      },
    });

    commentMonitor = window.ReviewApp.createCommentMonitor(appState, {
      onToast: showToast,
      onJumpToPdf: (tid) => {
        pdfViewer.focusThreadHighlight(tid);
        commentMonitor.focusThreadCard(tid);
        window.ReviewApp.cookieStore.saveState(appState);
      },
      onChangeColor: (tid, nextColor) => {
        const t = appState.threads.find((x) => x.id === tid);
        if (!t || t.authorId !== appState.user.id || t.color === nextColor) return;
        const prevColor = t.color;
        applyLocalMutation("COLOR_THREAD", { threadId: tid, color: nextColor });
        syncEngine.enqueueEvent("COLOR_THREAD", { threadId: tid, color: nextColor });
        activityUndo.record({
          action: "COLOR_THREAD",
          summary: `Changed color ${prevColor} -> ${nextColor}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "COLOR_THREAD", payload: { threadId: tid, color: prevColor } },
          redoEvent: { type: "COLOR_THREAD", payload: { threadId: tid, color: nextColor } },
        });
        refreshViews(false);
      },
      onEraseThread: (tid) => {
        const t = appState.threads.find((x) => x.id === tid);
        if (!t || t.authorId !== appState.user.id) return;
        const backup = JSON.parse(JSON.stringify(t));
        applyLocalMutation("ERASE_THREAD", { threadId: tid });
        syncEngine.enqueueEvent("ERASE_THREAD", { threadId: tid });
        activityUndo.record({
          action: "ERASE_THREAD",
          summary: `Erased thread on p.${t.page}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "RESTORE_THREAD", payload: { threadId: tid, _restoreSnapshot: backup } },
          redoEvent: { type: "ERASE_THREAD", payload: { threadId: tid } },
        });
        refreshViews(false);
        showToast("Thread erased (Ctrl+Z to undo)");
      },
      onToggleResolve: (tid) => {
        const t = appState.threads.find((x) => x.id === tid);
        if (!t || t.authorId !== appState.user.id) return;
        const prev = Boolean(t.resolved);
        const next = !prev;
        applyLocalMutation("TOGGLE_RESOLVE", { threadId: tid, resolved: next });
        syncEngine.enqueueEvent("TOGGLE_RESOLVE", { threadId: tid, resolved: next });
        activityUndo.record({
          action: next ? "RESOLVE_THREAD" : "REOPEN_THREAD",
          summary: next ? `Marked thread p.${t.page} resolved` : `Reopened thread p.${t.page}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "TOGGLE_RESOLVE", payload: { threadId: tid, resolved: prev } },
          redoEvent: { type: "TOGGLE_RESOLVE", payload: { threadId: tid, resolved: next } },
        });
        refreshViews(false);
      },
      onSaveOverview: (tid, nextOverview) => {
        const t = appState.threads.find((x) => x.id === tid);
        if (!t || t.authorId !== appState.user.id) return;
        const prevOverview = t.changesOverview || "";
        applyLocalMutation("UPDATE_CHANGES_OVERVIEW", { threadId: tid, changesOverview: nextOverview });
        syncEngine.enqueueEvent("UPDATE_CHANGES_OVERVIEW", { threadId: tid, changesOverview: nextOverview });
        activityUndo.record({
          action: "UPDATE_OVERVIEW",
          summary: `Updated changes overview on p.${t.page}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "UPDATE_CHANGES_OVERVIEW", payload: { threadId: tid, changesOverview: prevOverview } },
          redoEvent: { type: "UPDATE_CHANGES_OVERVIEW", payload: { threadId: tid, changesOverview: nextOverview } },
        });
        refreshViews(false);
      },
      onEditThread: (tid, nextContent) => {
        const t = appState.threads.find((x) => x.id === tid);
        if (!t || t.authorId !== appState.user.id) return;
        const prevContent = t.content;
        applyLocalMutation("EDIT_THREAD", { threadId: tid, content: nextContent });
        syncEngine.enqueueEvent("EDIT_THREAD", { threadId: tid, content: nextContent });
        activityUndo.record({
          action: "EDIT_THREAD",
          summary: `Edited thread comment on p.${t.page}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "EDIT_THREAD", payload: { threadId: tid, content: prevContent } },
          redoEvent: { type: "EDIT_THREAD", payload: { threadId: tid, content: nextContent } },
        });
        refreshViews(false);
      },
      onAddReply: (tid, content) => {
        const t = appState.threads.find((x) => x.id === tid);
        if (!t) return;
        const cid = makeId("cmt");
        const createdAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
        const payload = { id: cid, threadId: tid, content, createdAt };
        applyLocalMutation("ADD_COMMENT", payload);
        const backupComment = JSON.parse(JSON.stringify(t.comments.find((c) => c.id === cid)));
        syncEngine.enqueueEvent("ADD_COMMENT", payload);
        activityUndo.record({
          action: "ADD_RESPONSE",
          summary: `Replied on p.${t.page}: "${content.slice(0, 40)}"`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "ERASE_COMMENT", payload: { commentId: cid, threadId: tid } },
          redoEvent: {
            type: "RESTORE_COMMENT",
            payload: { commentId: cid, threadId: tid, _restoreComment: backupComment },
          },
        });
        refreshViews(false);
      },
      onEditComment: (tid, cid, nextContent) => {
        const t = appState.threads.find((x) => x.id === tid);
        const c = t?.comments?.find((x) => x.id === cid);
        if (!c || c.authorId !== appState.user.id) return;
        const prevContent = c.content;
        applyLocalMutation("EDIT_COMMENT", { commentId: cid, threadId: tid, content: nextContent });
        syncEngine.enqueueEvent("EDIT_COMMENT", { commentId: cid, content: nextContent });
        activityUndo.record({
          action: "EDIT_RESPONSE",
          summary: `Edited response on p.${t.page}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "EDIT_COMMENT", payload: { commentId: cid, threadId: tid, content: prevContent } },
          redoEvent: { type: "EDIT_COMMENT", payload: { commentId: cid, threadId: tid, content: nextContent } },
        });
        refreshViews(false);
      },
      onEraseComment: (tid, cid) => {
        const t = appState.threads.find((x) => x.id === tid);
        const c = t?.comments?.find((x) => x.id === cid);
        if (!c || c.authorId !== appState.user.id) return;
        const backup = JSON.parse(JSON.stringify(c));
        applyLocalMutation("ERASE_COMMENT", { commentId: cid, threadId: tid });
        syncEngine.enqueueEvent("ERASE_COMMENT", { commentId: cid });
        activityUndo.record({
          action: "ERASE_RESPONSE",
          summary: `Erased response on p.${t.page}`,
          threadId: tid,
          threadCode: t.threadCode,
          page: t.page,
          undoEvent: { type: "RESTORE_COMMENT", payload: { commentId: cid, threadId: tid, _restoreComment: backup } },
          redoEvent: { type: "ERASE_COMMENT", payload: { commentId: cid, threadId: tid } },
        });
        refreshViews(false);
        showToast("Response erased (Ctrl+Z to undo)");
      },
    });

    // --- Wire Topbar, Monitor Tabs, Reload & Reviewer Modal ---
    docSelect.addEventListener("change", async () => {
      appState.viewer.docName = docSelect.value;
      appState.viewer.page = 1;
      appState.viewer.scrollTop = 0;
      const meta = appState.pdfs.find((p) => p.name === appState.viewer.docName);
      await pdfViewer.loadPdf(meta, { force: true, skipRestoreScroll: true });
      syncEngine.resetCursor();
      await syncEngine.pullNow({ manual: true });
    });

    document.getElementById("workspace-switch-btn")?.addEventListener("click", async () => {
      const nextWs = wsInput.value.trim();
      if (!nextWs) return;
      await syncEngine.flushNow();
      appState.viewer.workspaceId = nextWs;
      appState.viewer.activeThreadId = "";
      syncEngine.resetCursor();
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("workspace", nextWs);
      window.history.replaceState({}, "", nextUrl);
      await syncEngine.pullNow({ manual: true });
      showToast(`Opened shared workspace: ${nextWs}`);
    });

    document.getElementById("prev-page-btn")?.addEventListener("click", () => {
      pdfViewer.scrollToPage(Math.max(1, (appState.viewer.page || 1) - 1));
    });
    document.getElementById("next-page-btn")?.addEventListener("click", () => {
      pdfViewer.scrollToPage(Math.min(pdfViewer.getPageCount(), (appState.viewer.page || 1) + 1));
    });
    document.getElementById("page-input")?.addEventListener("change", (ev) => {
      const p = Math.min(pdfViewer.getPageCount(), Math.max(1, Number(ev.target.value || 1)));
      pdfViewer.scrollToPage(p);
    });

    document.getElementById("zoom-out-btn")?.addEventListener("click", () => pdfViewer.setZoom(appState.viewer.zoom - 0.15));
    document.getElementById("zoom-in-btn")?.addEventListener("click", () => pdfViewer.setZoom(appState.viewer.zoom + 0.15));
    document.getElementById("fit-width-btn")?.addEventListener("click", () => pdfViewer.fitWidth());
    document.getElementById("region-mode-btn")?.addEventListener("click", () => {
      pdfViewer.setRegionMode(!pdfViewer.isRegionMode());
    });

    // Undo / Redo buttons & keyboard shortcuts
    for (const id of ["undo-btn", "activity-undo-btn"]) {
      document.getElementById(id)?.addEventListener("click", () => activityUndo.undo());
    }
    for (const id of ["redo-btn", "activity-redo-btn"]) {
      document.getElementById(id)?.addEventListener("click", () => activityUndo.redo());
    }
    window.addEventListener("keydown", (ev) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z" && !ev.shiftKey) {
        ev.preventDefault();
        activityUndo.undo();
      } else if ((ev.ctrlKey || ev.metaKey) && (ev.key.toLowerCase() === "y" || (ev.shiftKey && ev.key.toLowerCase() === "z"))) {
        ev.preventDefault();
        activityUndo.redo();
      }
    });

    // Monitor Tabs
    const tabThreads = document.getElementById("tab-threads");
    const tabActivity = document.getElementById("tab-activity");
    const threadsPanel = document.getElementById("threads-panel");
    const activityPanel = document.getElementById("activity-panel");
    const threadsSubbar = document.getElementById("threads-subbar");

    tabThreads.addEventListener("click", () => {
      tabThreads.classList.add("is-active");
      tabActivity.classList.remove("is-active");
      threadsPanel.hidden = false;
      threadsSubbar.hidden = false;
      activityPanel.hidden = true;
    });
    tabActivity.addEventListener("click", () => {
      tabActivity.classList.add("is-active");
      tabThreads.classList.remove("is-active");
      activityPanel.hidden = false;
      threadsPanel.hidden = true;
      threadsSubbar.hidden = true;
      activityUndo.render();
    });

    // Explicit Reload button on Comment Monitor
    document.getElementById("reload-monitor-btn")?.addEventListener("click", async () => {
      await window.ClientCompilerEngine.refreshAssets();
      await syncEngine.pullNow({ manual: true });
      showToast("Refreshed comments and saved client cookie");
    });

    // Reviewer identity & phase modal
    const modal = document.getElementById("reviewer-modal");
    const modalName = document.getElementById("modal-name-input");
    const modalPhase = document.getElementById("modal-phase-input");
    const modalUserId = document.getElementById("modal-user-id");

    document.getElementById("reviewer-btn")?.addEventListener("click", () => {
      modalName.value = appState.user.name;
      modalPhase.value = appState.phase;
      modalUserId.textContent = `User ID: ${appState.user.id} · Token locked in client cookie`;
      modal.hidden = false;
    });
    document.getElementById("modal-cancel-btn")?.addEventListener("click", () => {
      modal.hidden = true;
    });
    document.getElementById("modal-save-btn")?.addEventListener("click", () => {
      appState.user.name = modalName.value.trim() || appState.user.name;
      appState.phase = modalPhase.value.trim() || "phase-1";
      renderReviewerChip();
      window.ReviewApp.cookieStore.saveState(appState, { mirrorServer: true });
      modal.hidden = true;
      showToast(`Saved reviewer @${appState.user.name} (${appState.phase})`);
    });
    document.getElementById("modal-new-identity-btn")?.addEventListener("click", async () => {
      await syncEngine.flushNow();
      appState.user = window.ReviewApp.cookieStore.createFreshIdentity();
      appState.activity = [];
      modalName.value = appState.user.name;
      modalUserId.textContent = `User ID: ${appState.user.id} · Fresh reviewer session`;
      renderReviewerChip();
      window.ReviewApp.cookieStore.saveState(appState, { mirrorServer: true });
      refreshViews(false);
      showToast(`Switched to new reviewer identity @${appState.user.name}`);
    });

    // Initial PDF load + initial workspace pull + start 5s auto-update
    const initialPdf = appState.pdfs.find((p) => p.name === appState.viewer.docName) || appState.pdfs[0];
    await pdfViewer.loadPdf(initialPdf);
    await syncEngine.pullNow({ manual: false });
    syncEngine.startPolling();
  }

  window.ReviewApp.bootstrap = bootstrap;
})();
