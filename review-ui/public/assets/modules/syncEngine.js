/**
 * Sync Engine
 * - Outgoing 3-second event window bundler (batches rapid client actions)
 * - Incoming 5-second auto-poll loop (pulls 3s server event windows + snapshot)
 * - Manual Reload trigger (flushes bundle, checks asset/PDF updates, pulls state, saves cookie)
 */
(function () {
  "use strict";

  function createSyncEngine(appState, callbacks) {
    const bundleWindowMs = appState.syncConfig?.bundleWindowMs || 3000;
    const pollIntervalMs = appState.syncConfig?.pollIntervalMs || 5000;

    let outgoingQueue = [];
    let bundleTimer = null;
    let bundleDeadline = 0;
    let countdownTimer = null;
    let pollTimer = null;
    let isFlushing = false;
    let isPulling = false;
    let latestSeq = 0;

    function setSyncBadge(mode, text) {
      const wrap = document.getElementById("sync-status");
      const label = document.getElementById("sync-text");
      if (!wrap || !label) return;
      wrap.classList.remove("is-bundling", "is-syncing", "is-error");
      if (mode) wrap.classList.add(mode);
      label.textContent = text;
    }

    function updateBundleCountdown() {
      if (!outgoingQueue.length || !bundleDeadline) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        return;
      }
      const rem = Math.max(0, (bundleDeadline - Date.now()) / 1000);
      setSyncBadge("is-bundling", `Bundle ${outgoingQueue.length} (${rem.toFixed(1)}s)`);
    }

    function enqueueEvent(type, payload) {
      const eventId = `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      outgoingQueue.push({ eventId, type, payload });

      if (!bundleTimer) {
        bundleDeadline = Date.now() + bundleWindowMs;
        bundleTimer = setTimeout(() => {
          flushNow();
        }, bundleWindowMs);
        countdownTimer = setInterval(updateBundleCountdown, 200);
      }
      updateBundleCountdown();
      window.ReviewApp.cookieStore.saveState(appState);
      return eventId;
    }

    async function flushNow() {
      if (bundleTimer) {
        clearTimeout(bundleTimer);
        bundleTimer = null;
      }
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      bundleDeadline = 0;

      if (!outgoingQueue.length || isFlushing) return null;
      isFlushing = true;
      const batch = outgoingQueue.splice(0, outgoingQueue.length);
      setSyncBadge("is-syncing", `Syncing ${batch.length}...`);

      try {
        const ws = encodeURIComponent(appState.viewer.workspaceId);
        const resp = await fetch(`/api/workspaces/${ws}/events/bundle`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actorId: appState.user.id,
            actorName: appState.user.name,
            ownerToken: appState.user.token,
            events: batch,
          }),
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const data = await resp.json();
        latestSeq = Math.max(latestSeq, Number(data.latestSeq || 0));

        if (Array.isArray(data.rejected) && data.rejected.length) {
          for (const rej of data.rejected) {
            callbacks.onToast(`Rejected (${rej.type}): ${rej.reason}`, true);
          }
        }
        if (data.snapshot && callbacks.onSnapshot) {
          callbacks.onSnapshot(data.snapshot, { source: "bundle", serverTime: data.serverTime });
        }
        setSyncBadge("", `Synced (win #${data.bundleWindow})`);
        window.ReviewApp.cookieStore.saveState(appState);
        return data;
      } catch (err) {
        // Put unsent events back at head of queue for retry
        outgoingQueue = batch.concat(outgoingQueue);
        setSyncBadge("is-error", "Sync retry...");
        callbacks.onToast(`Bundle sync failed: ${err.message}`, true);
        return null;
      } finally {
        isFlushing = false;
      }
    }

    async function pullNow(options = {}) {
      if (isPulling) return null;
      isPulling = true;
      if (options.manual) {
        await flushNow();
        setSyncBadge("is-syncing", "Refreshing...");
      }
      try {
        const ws = encodeURIComponent(appState.viewer.workspaceId);
        const doc = encodeURIComponent(appState.viewer.docName || "");
        const url = `/api/workspaces/${ws}/events/pull?since_seq=${latestSeq}&doc=${doc}`;
        const resp = await fetch(url, { cache: "no-cache" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        latestSeq = Math.max(latestSeq, Number(data.latestSeq || 0));

        if (data.snapshot && callbacks.onSnapshot) {
          callbacks.onSnapshot(data.snapshot, {
            source: options.manual ? "manual-reload" : "poll-5s",
            bundles: data.bundles || [],
            pdfs: data.pdfs || [],
            serverTime: data.serverTime,
          });
        }

        const timeLabel = new Date().toTimeString().slice(0, 8);
        const pollMeta = document.getElementById("poll-meta");
        if (pollMeta) {
          const bundleCount = (data.bundles || []).length;
          pollMeta.textContent = `Updated ${timeLabel} · Auto 5s · Bundle 3s${bundleCount ? ` (+${bundleCount} win)` : ""}`;
        }

        if (!outgoingQueue.length) {
          setSyncBadge("", `Synced ${timeLabel}`);
        }
        // Requirement: each update also saves the client cookie
        window.ReviewApp.cookieStore.saveState(appState, { mirrorServer: Boolean(options.manual) });
        return data;
      } catch (err) {
        setSyncBadge("is-error", "Offline / retry");
        if (options.manual) callbacks.onToast(`Refresh failed: ${err.message}`, true);
        return null;
      } finally {
        isPulling = false;
      }
    }

    function startPolling() {
      stopPolling();
      pollTimer = setInterval(() => {
        pullNow({ manual: false });
      }, pollIntervalMs);
    }

    function stopPolling() {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }

    function resetCursor() {
      latestSeq = 0;
    }

    // Best-effort flush on page unload
    window.addEventListener("beforeunload", () => {
      window.ReviewApp.cookieStore.saveState(appState);
      if (outgoingQueue.length && navigator.sendBeacon) {
        const ws = encodeURIComponent(appState.viewer.workspaceId);
        const blob = new Blob(
          [
            JSON.stringify({
              actorId: appState.user.id,
              actorName: appState.user.name,
              ownerToken: appState.user.token,
              events: outgoingQueue,
            }),
          ],
          { type: "application/json" }
        );
        navigator.sendBeacon(`/api/workspaces/${ws}/events/bundle`, blob);
      }
    });

    return {
      enqueueEvent,
      flushNow,
      pullNow,
      startPolling,
      stopPolling,
      resetCursor,
      hasPending: () => outgoingQueue.length > 0,
    };
  }

  window.ReviewApp.createSyncEngine = createSyncEngine;
})();
