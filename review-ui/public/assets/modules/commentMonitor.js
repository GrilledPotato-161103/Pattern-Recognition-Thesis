/**
 * Comment Monitor Module
 * Renders all public workspace threads using the compiled 3-part thread template:
 *   1. Header (Left: Color + Erase toggle bar | Right: Resolved symbol + Changes Overview toggle)
 *   2. Body (Quoted passage, root comment, responses, open reply composer)
 *   3. Footer (Canonical code user:position:time-created)
 * Strictly enforces owner-only edit/color/erase controls while allowing all reviewers to participate.
 */
(function () {
  "use strict";

  function createCommentMonitor(appState, actions) {
    const openOverviews = new Set();
    const replyDrafts = new Map();
    let searchQuery = "";

    const listEl = document.getElementById("thread-list");
    const emptyEl = document.getElementById("threads-empty");
    const countEl = document.getElementById("threads-count");

    function getFilteredThreads() {
      const q = searchQuery.trim().toLowerCase();
      return (appState.threads || []).filter((t) => {
        if (t.docName !== appState.viewer.docName) return false;
        if (appState.viewer.filter === "open" && t.resolved) return false;
        if (appState.viewer.filter === "resolved" && !t.resolved) return false;
        if (appState.viewer.filter === "mine" && t.authorId !== appState.user.id) return false;
        if (q) {
          const hay = [
            t.threadCode,
            t.quoteText,
            t.content,
            t.changesOverview,
            t.authorName,
            ...(t.comments || []).map((c) => `${c.authorName} ${c.content}`),
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function captureActiveDrafts() {
      listEl.querySelectorAll(".thread-card").forEach((card) => {
        const tid = card.dataset.threadId;
        const inp = card.querySelector(".reply-input");
        if (tid && inp) {
          if (inp.value) replyDrafts.set(tid, inp.value);
          else replyDrafts.delete(tid);
        }
      });
    }

    function buildResponsesHtml(thread) {
      const esc = window.ClientCompilerEngine.escapeHtml;
      return (thread.comments || [])
        .map((c) => {
          const isMine = c.authorId === appState.user.id;
          const timeStr = (c.createdAt || "").replace("T", " ").slice(0, 16);
          const ownerControls = isMine
            ? `<span class="comment-actions">
                 <button type="button" class="link-btn" data-action="start-comment-edit" data-comment-id="${esc(c.id)}">Edit</button>
                 <button type="button" class="link-btn danger" data-action="erase-comment" data-comment-id="${esc(c.id)}">Erase</button>
               </span>`
            : "";
          const badge = isMine ? `<span class="owner-badge">You</span>` : "";
          return `
            <div class="response-item" data-comment-id="${esc(c.id)}">
              <div class="comment-meta">
                <span class="author-name">${esc(c.authorName)}</span>
                ${badge}
                <span class="comment-time">${esc(timeStr)}</span>
                ${ownerControls}
              </div>
              <div class="comment-text">${esc(c.content)}</div>
              <div class="comment-editor" hidden>
                <textarea class="inline-textarea comment-textarea" rows="2">${esc(c.content)}</textarea>
                <div class="inline-editor-actions">
                  <button type="button" class="ctrl-btn ctrl-btn-xs" data-action="cancel-comment-edit" data-comment-id="${esc(c.id)}">Cancel</button>
                  <button type="button" class="ctrl-btn ctrl-btn-xs ctrl-btn-primary" data-action="save-comment-edit" data-comment-id="${esc(c.id)}">Save</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    function render(options = {}) {
      // Do not clobber active inline edit box during background 5s polling
      if (options.isBackground && listEl.querySelector(".root-editor:not([hidden]), .overview-editor:not([hidden]), .comment-editor:not([hidden])")) {
        return;
      }

      const activeInputTid = document.activeElement?.closest(".thread-card")?.dataset.threadId || null;
      const activeCursor = document.activeElement?.classList?.contains("reply-input")
        ? document.activeElement.selectionStart
        : null;
      captureActiveDrafts();

      const allDocThreads = (appState.threads || []).filter((t) => t.docName === appState.viewer.docName);
      if (countEl) countEl.textContent = String(allDocThreads.length);

      const visible = getFilteredThreads();
      if (!visible.length) {
        listEl.innerHTML = "";
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;

      const htmlParts = visible.map((t) => {
        const isOwner = t.authorId === appState.user.id;
        const overviewOpen = openOverviews.has(t.id);
        const replyCount = (t.comments || []).length;
        return window.ClientCompilerEngine.renderTemplate("threadCard", {
          id: t.id,
          color: t.color || "yellow",
          resolvedClass: t.resolved ? "is-resolved" : "",
          ownerClass: isOwner ? "is-mine" : "is-other",
          ownerDisabledAttr: isOwner ? "" : "disabled",
          colorBtnTitle: isOwner ? "Toggle highlight color" : "Only the thread owner can change highlight color",
          eraseBtnTitle: isOwner ? "Erase your thread" : "Only the thread owner can erase this thread",
          resolveBtnTitle: isOwner
            ? t.resolved
              ? "Reopen thread"
              : "Mark thread as resolved"
            : "Only the thread owner can toggle resolved status",
          resolvedBtnClass: t.resolved ? "is-resolved" : "",
          resolvedSymbol: t.resolved ? "✓" : "○",
          resolvedLabel: t.resolved ? "Resolved" : "Open",
          overviewExpanded: overviewOpen ? "true" : "false",
          overviewChevron: overviewOpen ? "▾" : "▸",
          overviewHiddenAttr: overviewOpen ? "" : "hidden",
          overviewEditBtnHtml: isOwner
            ? `<button type="button" class="link-btn" data-action="start-overview-edit">Edit overview</button>`
            : "",
          changesOverviewText: t.changesOverview
            ? t.changesOverview
            : "No changes overview recorded yet for this thread.",
          changesOverviewRaw: t.changesOverview || "",
          page: t.page,
          quotePreview: t.quoteText ? `“${t.quoteText}”` : "(Highlighted region)",
          authorName: t.authorName,
          ownerBadgeHtml: isOwner ? `<span class="owner-badge">You</span>` : "",
          rootEditBtnHtml: isOwner
            ? `<span class="comment-actions"><button type="button" class="link-btn" data-action="start-root-edit">Edit</button></span>`
            : "",
          content: t.content,
          responsesHtml: buildResponsesHtml(t),
          threadCode: t.threadCode,
          replyCountLabel: replyCount === 1 ? "1 reply" : `${replyCount} replies`,
        });
      });

      listEl.innerHTML = htmlParts.join("");

      // Restore focused state & any in-progress reply drafts
      if (appState.viewer.activeThreadId) {
        const focusedCard = listEl.querySelector(`[data-thread-id="${CSS.escape(appState.viewer.activeThreadId)}"]`);
        if (focusedCard) focusedCard.classList.add("is-focused");
      }

      listEl.querySelectorAll(".thread-card").forEach((card) => {
        const tid = card.dataset.threadId;
        const inp = card.querySelector(".reply-input");
        if (inp && replyDrafts.has(tid)) {
          inp.value = replyDrafts.get(tid);
        }
        if (inp && tid === activeInputTid && activeCursor !== null) {
          inp.focus();
          inp.setSelectionRange(activeCursor, activeCursor);
        }
      });
    }

    function focusThreadCard(threadId) {
      appState.viewer.activeThreadId = threadId;
      // Ensure Threads tab is active
      document.getElementById("tab-threads")?.click();
      listEl.querySelectorAll(".thread-card.is-focused").forEach((c) => c.classList.remove("is-focused"));
      let card = listEl.querySelector(`[data-thread-id="${CSS.escape(threadId)}"]`);
      if (!card) {
        // Reset filter if the clicked highlight belongs to a hidden filter
        appState.viewer.filter = "all";
        searchQuery = "";
        const searchEl = document.getElementById("thread-search");
        if (searchEl) searchEl.value = "";
        document.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.filter === "all");
        });
        render();
        card = listEl.querySelector(`[data-thread-id="${CSS.escape(threadId)}"]`);
      }
      if (card) {
        card.classList.add("is-focused");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    // --- Event Delegation for all 3-part thread card actions ---
    listEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-action]");
      if (!btn) return;
      const card = btn.closest(".thread-card");
      if (!card) return;
      const tid = card.dataset.threadId;
      const action = btn.dataset.action;

      if (action === "toggle-palette") {
        const pal = card.querySelector(".inline-palette");
        if (pal) pal.hidden = !pal.hidden;
      } else if (action === "set-color") {
        const pal = card.querySelector(".inline-palette");
        if (pal) pal.hidden = true;
        actions.onChangeColor(tid, btn.dataset.color);
      } else if (action === "erase-thread") {
        actions.onEraseThread(tid);
      } else if (action === "toggle-resolve") {
        actions.onToggleResolve(tid);
      } else if (action === "toggle-overview") {
        if (openOverviews.has(tid)) openOverviews.delete(tid);
        else openOverviews.add(tid);
        render();
      } else if (action === "start-overview-edit") {
        card.querySelector(".overview-content").hidden = true;
        card.querySelector(".overview-editor").hidden = false;
        card.querySelector(".overview-textarea")?.focus();
      } else if (action === "cancel-overview-edit") {
        card.querySelector(".overview-content").hidden = false;
        card.querySelector(".overview-editor").hidden = true;
      } else if (action === "save-overview") {
        const val = card.querySelector(".overview-textarea")?.value.trim() || "";
        openOverviews.add(tid);
        actions.onSaveOverview(tid, val);
      } else if (action === "jump-to-pdf") {
        actions.onJumpToPdf(tid);
      } else if (action === "start-root-edit") {
        card.querySelector(".root-comment .comment-text").hidden = true;
        card.querySelector(".root-editor").hidden = false;
        card.querySelector(".root-textarea")?.focus();
      } else if (action === "cancel-root-edit") {
        card.querySelector(".root-comment .comment-text").hidden = false;
        card.querySelector(".root-editor").hidden = true;
      } else if (action === "save-root-edit") {
        const val = card.querySelector(".root-textarea")?.value.trim() || "";
        if (val) actions.onEditThread(tid, val);
      } else if (action === "start-comment-edit") {
        const item = card.querySelector(`.response-item[data-comment-id="${CSS.escape(btn.dataset.commentId)}"]`);
        if (item) {
          item.querySelector(".comment-text").hidden = true;
          item.querySelector(".comment-editor").hidden = false;
          item.querySelector(".comment-textarea")?.focus();
        }
      } else if (action === "cancel-comment-edit") {
        const item = card.querySelector(`.response-item[data-comment-id="${CSS.escape(btn.dataset.commentId)}"]`);
        if (item) {
          item.querySelector(".comment-text").hidden = false;
          item.querySelector(".comment-editor").hidden = true;
        }
      } else if (action === "save-comment-edit") {
        const cid = btn.dataset.commentId;
        const item = card.querySelector(`.response-item[data-comment-id="${CSS.escape(cid)}"]`);
        const val = item?.querySelector(".comment-textarea")?.value.trim() || "";
        if (val) actions.onEditComment(tid, cid, val);
      } else if (action === "erase-comment") {
        actions.onEraseComment(tid, btn.dataset.commentId);
      } else if (action === "copy-code") {
        const codeText = btn.textContent.trim();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(codeText).then(() => actions.onToast(`Copied code: ${codeText}`));
        } else {
          actions.onToast(`Code: ${codeText}`);
        }
      }
    });

    listEl.addEventListener("submit", (ev) => {
      const form = ev.target.closest(".reply-form");
      if (!form) return;
      ev.preventDefault();
      const card = form.closest(".thread-card");
      const tid = card?.dataset.threadId;
      const inp = form.querySelector(".reply-input");
      const val = inp?.value.trim() || "";
      if (!tid || !val) return;
      inp.value = "";
      replyDrafts.delete(tid);
      actions.onAddReply(tid, val);
    });

    // Filters & search
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.viewer.filter = btn.dataset.filter || "all";
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
        window.ReviewApp.cookieStore.saveState(appState);
      });
    });

    document.getElementById("thread-search")?.addEventListener("input", (ev) => {
      searchQuery = ev.target.value || "";
      render();
    });

    return { render, focusThreadCard };
  }

  window.ReviewApp.createCommentMonitor = createCommentMonitor;
})();
