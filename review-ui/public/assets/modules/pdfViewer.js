/**
 * PDF.js Viewer, Selectable Text Highlighting, Box Region Highlighting,
 * and Click-on-Highlight Navigation.
 */
(function () {
  "use strict";

  function createPdfViewer(appState, callbacks) {
    let pdfDoc = null;
    let currentPdfHash = "";
    let pageShells = new Map();
    let regionMode = false;
    let draftSelection = null;
    let scrollSaveTimer = null;

    const stage = document.getElementById("pdf-stage");
    const pagesContainer = document.getElementById("pdf-pages");
    const emptyEl = document.getElementById("pdf-empty");

    async function loadPdf(pdfMeta, options = {}) {
      if (!pdfMeta || !pdfMeta.url) {
        pagesContainer.innerHTML = "";
        emptyEl.hidden = false;
        return;
      }
      if (!options.force && currentPdfHash && currentPdfHash === pdfMeta.hash && pdfDoc) {
        return;
      }
      emptyEl.hidden = true;
      currentPdfHash = pdfMeta.hash || "";

      const url = `${pdfMeta.url}?v=${encodeURIComponent(pdfMeta.hash || Date.now())}`;
      const loadingTask = window.pdfjsLib.getDocument({ url });
      pdfDoc = await loadingTask.promise;

      const countEl = document.getElementById("page-count");
      const pageInput = document.getElementById("page-input");
      if (countEl) countEl.textContent = String(pdfDoc.numPages);
      if (pageInput) {
        pageInput.max = String(pdfDoc.numPages);
        appState.viewer.page = Math.min(Math.max(1, appState.viewer.page || 1), pdfDoc.numPages);
        pageInput.value = String(appState.viewer.page);
      }

      await renderAllPages();
      if (appState.viewer.scrollTop > 0 && !options.skipRestoreScroll) {
        stage.scrollTop = appState.viewer.scrollTop;
      } else if (appState.viewer.page > 1) {
        scrollToPage(appState.viewer.page, false);
      }
    }

    async function renderAllPages() {
      if (!pdfDoc) return;
      pagesContainer.innerHTML = "";
      pageShells.clear();

      const scale = appState.viewer.zoom || 1.1;
      const zoomLabel = document.getElementById("zoom-label");
      if (zoomLabel) zoomLabel.textContent = `${Math.round(scale * 100)}%`;

      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const dpr = window.devicePixelRatio || 1;

        const shell = document.createElement("div");
        shell.className = "pdf-page-shell";
        shell.dataset.page = String(pageNum);
        shell.style.width = `${viewport.width}px`;
        shell.style.height = `${viewport.height}px`;
        shell.style.setProperty("--scale-factor", String(scale));

        const numTag = document.createElement("span");
        numTag.className = "pdf-page-num-tag";
        numTag.textContent = `p.${pageNum}`;
        shell.appendChild(numTag);

        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        shell.appendChild(canvas);

        const textLayerDiv = document.createElement("div");
        textLayerDiv.className = "textLayer";
        textLayerDiv.style.width = `${viewport.width}px`;
        textLayerDiv.style.height = `${viewport.height}px`;
        shell.appendChild(textLayerDiv);

        const highlightLayer = document.createElement("div");
        highlightLayer.className = "highlight-layer";
        shell.appendChild(highlightLayer);

        pagesContainer.appendChild(shell);
        pageShells.set(pageNum, { shell, highlightLayer, viewport });

        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        await page.render({ canvasContext: ctx, viewport }).promise;

        const textContent = await page.getTextContent();
        if (window.pdfjsLib.renderTextLayer) {
          await window.pdfjsLib.renderTextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport,
            textDivs: [],
          }).promise;
        }
      }

      renderHighlights();
    }

    function renderHighlights() {
      const threads = appState.threads || [];
      const activeId = appState.viewer.activeThreadId;
      for (const { highlightLayer } of pageShells.values()) {
        highlightLayer.innerHTML = "";
      }

      for (const t of threads) {
        if (t.docName !== appState.viewer.docName) continue;
        const pageObj = pageShells.get(Number(t.page));
        if (!pageObj) continue;

        for (const r of t.rects || []) {
          const rectEl = document.createElement("div");
          rectEl.className = `pdf-highlight-rect color-${t.color || "yellow"}${t.resolved ? " is-resolved" : ""}${
            t.id === activeId ? " is-focused" : ""
          }`;
          rectEl.dataset.threadId = t.id;
          rectEl.style.left = `${(Number(r.x) * 100).toFixed(3)}%`;
          rectEl.style.top = `${(Number(r.y) * 100).toFixed(3)}%`;
          rectEl.style.width = `${(Number(r.w) * 100).toFixed(3)}%`;
          rectEl.style.height = `${(Number(r.h) * 100).toFixed(3)}%`;
          rectEl.title = `${t.authorName}: ${t.content.slice(0, 90)} (Click to open thread)`;
          rectEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            callbacks.onHighlightClick(t.id);
          });
          pageObj.highlightLayer.appendChild(rectEl);
        }
      }
    }

    function scrollToPage(pageNum, smooth = true) {
      const target = pageShells.get(Number(pageNum));
      if (!target) return;
      target.shell.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      appState.viewer.page = Number(pageNum);
      const pageInput = document.getElementById("page-input");
      if (pageInput) pageInput.value = String(pageNum);
    }

    function focusThreadHighlight(threadId) {
      appState.viewer.activeThreadId = threadId;
      renderHighlights();
      const t = (appState.threads || []).find((x) => x.id === threadId);
      if (!t) return;
      const pageObj = pageShells.get(Number(t.page));
      if (!pageObj) return;
      const el = pageObj.highlightLayer.querySelector(`[data-thread-id="${CSS.escape(threadId)}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        scrollToPage(t.page, true);
      }
    }

    function setZoom(nextZoom) {
      const clamped = Math.min(2.4, Math.max(0.6, Number(nextZoom.toFixed(2))));
      if (clamped === appState.viewer.zoom) return;
      appState.viewer.zoom = clamped;
      renderAllPages().then(() => {
        window.ReviewApp.cookieStore.saveState(appState);
      });
    }

    async function fitWidth() {
      if (!pdfDoc) return;
      const page = await pdfDoc.getPage(appState.viewer.page || 1);
      const baseVp = page.getViewport({ scale: 1 });
      const available = Math.max(320, stage.clientWidth - 72);
      setZoom(available / baseVp.width);
    }

    function setRegionMode(enabled) {
      regionMode = Boolean(enabled);
      stage.classList.toggle("region-mode", regionMode);
      const btn = document.getElementById("region-mode-btn");
      if (btn) btn.classList.toggle("is-active", regionMode);
    }

    // --- Selection Popover Helpers ---
    const popover = document.getElementById("selection-popover");
    const popoverQuote = document.getElementById("popover-quote");
    const popoverPos = document.getElementById("popover-pos");
    const popoverComment = document.getElementById("popover-comment");
    const popoverOverview = document.getElementById("popover-overview");
    let selectedColor = "yellow";

    function openPopover(selectionInfo, clientX, clientY) {
      draftSelection = selectionInfo;
      popoverPos.textContent = selectionInfo.positionCode;
      popoverQuote.textContent = selectionInfo.quoteText || "(Highlighted region)";
      popoverComment.value = "";
      popoverOverview.value = "";
      popover.hidden = false;

      const popW = 320;
      const popH = 270;
      const left = Math.min(window.innerWidth - popW - 14, Math.max(14, clientX - popW / 2));
      const top = Math.min(window.innerHeight - popH - 14, Math.max(54, clientY + 14));
      popover.style.left = `${left}px`;
      popover.style.top = `${top}px`;
      popoverComment.focus();
    }

    function closePopover() {
      popover.hidden = true;
      draftSelection = null;
      const sel = window.getSelection();
      if (sel) sel.removeAllRanges();
    }

    // Color swatch clicks in popover
    document.getElementById("popover-swatches")?.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".swatch");
      if (!btn) return;
      selectedColor = btn.dataset.color || "yellow";
      document.querySelectorAll("#popover-swatches .swatch").forEach((b) => {
        b.classList.toggle("is-selected", b === btn);
      });
    });

    document.getElementById("popover-close-btn")?.addEventListener("click", closePopover);
    document.getElementById("popover-cancel-btn")?.addEventListener("click", closePopover);
    document.getElementById("popover-create-btn")?.addEventListener("click", () => {
      if (!draftSelection) return;
      const content = popoverComment.value.trim();
      if (!content) {
        popoverComment.focus();
        return;
      }
      const overview = popoverOverview.value.trim();
      callbacks.onCreateThread({
        page: draftSelection.page,
        positionCode: draftSelection.positionCode,
        rects: draftSelection.rects,
        quoteText: draftSelection.quoteText,
        color: selectedColor,
        content,
        changesOverview: overview,
      });
      closePopover();
    });

    // --- Text Layer Highlighting ---
    pagesContainer.addEventListener("mouseup", (ev) => {
      if (regionMode) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const text = sel.toString().replace(/\s+/g, " ").trim();
      if (!text) return;

      const range = sel.getRangeAt(0);
      const ancestor = range.commonAncestorContainer.nodeType === 1
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement;
      const shell = ancestor?.closest(".pdf-page-shell");
      if (!shell) return;

      const pageNum = Number(shell.dataset.page || 1);
      const shellRect = shell.getBoundingClientRect();
      const rawRects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      if (!rawRects.length) return;

      const normRects = rawRects.slice(0, 40).map((r) => ({
        x: Math.max(0, (r.left - shellRect.left) / shellRect.width),
        y: Math.max(0, (r.top - shellRect.top) / shellRect.height),
        w: Math.min(1, r.width / shellRect.width),
        h: Math.min(1, r.height / shellRect.height),
      }));

      const yPct = Math.round(normRects[0].y * 100);
      openPopover(
        {
          page: pageNum,
          positionCode: `p${pageNum}-y${String(yPct).padStart(2, "0")}`,
          rects: normRects,
          quoteText: text.slice(0, 400),
        },
        ev.clientX,
        ev.clientY
      );
    });

    // --- Box Region Highlighting (for equations, tables, figures) ---
    let dragState = null;
    pagesContainer.addEventListener("mousedown", (ev) => {
      if (!regionMode) return;
      const shell = ev.target.closest(".pdf-page-shell");
      if (!shell) return;
      ev.preventDefault();
      const shellRect = shell.getBoundingClientRect();
      const draftBox = document.createElement("div");
      draftBox.className = "region-draft-box";
      shell.appendChild(draftBox);
      dragState = {
        shell,
        shellRect,
        page: Number(shell.dataset.page || 1),
        startX: ev.clientX - shellRect.left,
        startY: ev.clientY - shellRect.top,
        draftBox,
      };
    });

    window.addEventListener("mousemove", (ev) => {
      if (!dragState) return;
      const curX = Math.max(0, Math.min(dragState.shellRect.width, ev.clientX - dragState.shellRect.left));
      const curY = Math.max(0, Math.min(dragState.shellRect.height, ev.clientY - dragState.shellRect.top));
      const x = Math.min(dragState.startX, curX);
      const y = Math.min(dragState.startY, curY);
      const w = Math.abs(curX - dragState.startX);
      const h = Math.abs(curY - dragState.startY);
      dragState.draftBox.style.left = `${x}px`;
      dragState.draftBox.style.top = `${y}px`;
      dragState.draftBox.style.width = `${w}px`;
      dragState.draftBox.style.height = `${h}px`;
    });

    window.addEventListener("mouseup", (ev) => {
      if (!dragState) return;
      const curX = Math.max(0, Math.min(dragState.shellRect.width, ev.clientX - dragState.shellRect.left));
      const curY = Math.max(0, Math.min(dragState.shellRect.height, ev.clientY - dragState.shellRect.top));
      const x = Math.min(dragState.startX, curX);
      const y = Math.min(dragState.startY, curY);
      const w = Math.abs(curX - dragState.startX);
      const h = Math.abs(curY - dragState.startY);
      dragState.draftBox.remove();
      const { page, shellRect } = dragState;
      dragState = null;
      if (w < 10 || h < 10) return;

      const norm = {
        x: x / shellRect.width,
        y: y / shellRect.height,
        w: w / shellRect.width,
        h: h / shellRect.height,
      };
      const yPct = Math.round(norm.y * 100);
      openPopover(
        {
          page,
          positionCode: `p${page}-box${String(yPct).padStart(2, "0")}`,
          rects: [norm],
          quoteText: `[Selected region on page ${page}]`,
        },
        ev.clientX,
        ev.clientY
      );
    });

    // Track current visible page & scroll position into cookie viewer state
    stage.addEventListener("scroll", () => {
      const stageMid = stage.scrollTop + stage.clientHeight * 0.3;
      let visiblePage = appState.viewer.page;
      for (const [pageNum, { shell }] of pageShells.entries()) {
        if (shell.offsetTop <= stageMid) visiblePage = pageNum;
      }
      appState.viewer.page = visiblePage;
      appState.viewer.scrollTop = stage.scrollTop;
      const pageInput = document.getElementById("page-input");
      if (pageInput && document.activeElement !== pageInput) {
        pageInput.value = String(visiblePage);
      }
      clearTimeout(scrollSaveTimer);
      scrollSaveTimer = setTimeout(() => {
        window.ReviewApp.cookieStore.saveState(appState);
      }, 600);
    });

    return {
      loadPdf,
      renderHighlights,
      scrollToPage,
      focusThreadHighlight,
      setZoom,
      fitWidth,
      setRegionMode,
      isRegionMode: () => regionMode,
      getPageCount: () => (pdfDoc ? pdfDoc.numPages : 0),
    };
  }

  window.ReviewApp.createPdfViewer = createPdfViewer;
})();
