/**
 * Client Cookie Store
 * Persists reviewer identity/token, review phase, viewer state, and compact
 * per-user activity log in the `pr_review_state` HTTP cookie on every update.
 */
(function () {
  "use strict";

  const COOKIE_NAME = "pr_review_state";
  const MAX_COOKIE_BYTES = 3600;

  function randomHex(bytes) {
    const arr = new Uint8Array(bytes);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function createFreshIdentity() {
    const suffix = randomHex(2);
    return {
      id: `usr_${randomHex(6)}`,
      name: `reviewer-${suffix}`,
      token: randomHex(16),
    };
  }

  function readRawCookie(name) {
    const prefix = `${name}=`;
    const parts = (document.cookie || "").split("; ");
    for (const part of parts) {
      if (part.startsWith(prefix)) {
        return part.slice(prefix.length);
      }
    }
    return null;
  }

  function loadState(defaultWorkspace, defaultDoc) {
    const raw = readRawCookie(COOKIE_NAME);
    let parsed = null;
    if (raw) {
      try {
        parsed = JSON.parse(decodeURIComponent(raw));
      } catch (_) {
        parsed = null;
      }
    }

    const user =
      parsed && parsed.u && parsed.u.id && parsed.u.token
        ? { id: parsed.u.id, name: parsed.u.name || "reviewer", token: parsed.u.token }
        : createFreshIdentity();

    const viewer = {
      workspaceId: (parsed && parsed.v && parsed.v.ws) || defaultWorkspace || "pattern-recognition-thesis",
      docName: (parsed && parsed.v && parsed.v.doc) || defaultDoc || "report.pdf",
      page: Number(parsed && parsed.v && parsed.v.page) || 1,
      zoom: Number(parsed && parsed.v && parsed.v.zoom) || 1.1,
      filter: (parsed && parsed.v && parsed.v.filter) || "all",
      activeThreadId: (parsed && parsed.v && parsed.v.active) || "",
      scrollTop: Number(parsed && parsed.v && parsed.v.scroll) || 0,
    };

    const phase = (parsed && parsed.p) || "phase-1";
    const cookieActivity = Array.isArray(parsed && parsed.a) ? parsed.a : [];

    // Restore full undo/redo payloads from localStorage if available for this user
    let fullActivity = [];
    try {
      const lsRaw = localStorage.getItem(`pr_activity_${user.id}`);
      if (lsRaw) fullActivity = JSON.parse(lsRaw);
    } catch (_) {
      fullActivity = [];
    }
    if (!fullActivity.length && cookieActivity.length) {
      fullActivity = cookieActivity.map((item) => ({
        id: item.i,
        action: item.t,
        summary: item.s,
        threadId: item.tid || "",
        threadCode: item.c || "",
        page: item.pg || 1,
        ts: item.ts || "",
        undone: Boolean(item.u),
        undoEvent: null,
        redoEvent: null,
      }));
    }

    return { user, phase, viewer, activity: fullActivity };
  }

  function compactActivityForCookie(activityList) {
    // Keep most recent 15 compact entries so total cookie stays well below 4KB
    return (activityList || []).slice(0, 15).map((item) => ({
      i: String(item.id || "").slice(0, 14),
      t: String(item.action || "").slice(0, 18),
      s: String(item.summary || "").slice(0, 48),
      tid: String(item.threadId || "").slice(0, 36),
      pg: Number(item.page || 1),
      ts: String(item.ts || "").slice(11, 19),
      u: item.undone ? 1 : 0,
    }));
  }

  function serializeForCookie(state) {
    let compactAct = compactActivityForCookie(state.activity);
    let encoded = "";
    while (true) {
      const payload = {
        u: { id: state.user.id, name: state.user.name, tok: state.user.token },
        p: state.phase,
        v: {
          ws: state.viewer.workspaceId,
          doc: state.viewer.docName,
          page: state.viewer.page,
          zoom: Number(state.viewer.zoom.toFixed(2)),
          filter: state.viewer.filter,
          active: state.viewer.activeThreadId || "",
          scroll: Math.round(state.viewer.scrollTop || 0),
        },
        a: compactAct,
      };
      encoded = encodeURIComponent(JSON.stringify(payload));
      if (encoded.length <= MAX_COOKIE_BYTES || compactAct.length === 0) break;
      compactAct = compactAct.slice(0, Math.max(0, compactAct.length - 2));
    }
    return encoded;
  }

  function saveState(state, options = {}) {
    try {
      localStorage.setItem(`pr_activity_${state.user.id}`, JSON.stringify((state.activity || []).slice(0, 100)));
    } catch (_) {
      // Ignore storage quota issues
    }

    const encoded = serializeForCookie(state);
    const maxAge = 60 * 60 * 24 * 30;
    document.cookie = `${COOKIE_NAME}=${encoded}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;

    const metaEl = document.getElementById("cookie-meta");
    if (metaEl) {
      const nowStr = new Date().toTimeString().slice(0, 8);
      metaEl.textContent = `Cookie saved ${nowStr} (${encoded.length}B)`;
    }

    if (options.mirrorServer) {
      fetch("/api/client/cookie-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cookieValue: encoded }),
      }).catch(() => {});
    }
    return encoded.length;
  }

  window.ReviewApp.cookieStore = {
    createFreshIdentity,
    loadState,
    saveState,
  };
})();
