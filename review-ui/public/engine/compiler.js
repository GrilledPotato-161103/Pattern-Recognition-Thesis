/**
 * Client-Side Asset Puller & Webpage Compiler Engine
 *
 * Fetches the server asset manifest, pulls raw CSS, HTML templates, vendor PDF.js,
 * and modular JS sources with checksum versioning, compiles the webpage DOM at
 * the client side, and boots the collaborative review workbench.
 */
(function () {
  "use strict";

  const cache = new Map();
  const compiledTemplates = new Map();
  let currentManifest = null;

  function setBootProgress(pct, message) {
    const bar = document.getElementById("boot-bar");
    const status = document.getElementById("boot-status");
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (status) status.textContent = message;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  async function pullTextAsset(url, hash) {
    const key = `${url}@${hash || "latest"}`;
    if (cache.has(key)) return cache.get(key);
    const sep = url.includes("?") ? "&" : "?";
    const resp = await fetch(`${url}${sep}v=${encodeURIComponent(hash || Date.now())}`, {
      cache: "no-cache",
    });
    if (!resp.ok) {
      throw new Error(`Failed to pull asset ${url} (HTTP ${resp.status})`);
    }
    const text = await resp.text();
    cache.set(key, text);
    return text;
  }

  function injectCompiledStyle(id, cssText, hash) {
    let el = document.querySelector(`style[data-compiled-style="${id}"]`);
    if (el && el.dataset.hash === hash) return;
    if (!el) {
      el = document.createElement("style");
      el.dataset.compiledStyle = id;
      document.head.appendChild(el);
    }
    el.dataset.hash = hash || "";
    el.textContent = cssText;
  }

  function evaluateCompiledScript(name, sourceText) {
    const wrapped = `${sourceText}\n//# sourceURL=client-compiled://${name}`;
    const fn = new Function(wrapped);
    fn();
  }

  function compileTemplate(name, rawHtml) {
    compiledTemplates.set(name, rawHtml);
  }

  function renderTemplate(name, data = {}) {
    const tpl = compiledTemplates.get(name);
    if (!tpl) throw new Error(`Template '${name}' is not compiled.`);
    return tpl.replace(/\{\{\{\s*([\w.-]+)\s*\}\}\}|\{\{\s*([\w.-]+)\s*\}\}/g, (_, rawKey, escKey) => {
      const key = rawKey || escKey;
      const val = key.split(".").reduce((acc, part) => (acc != null ? acc[part] : ""), data);
      return rawKey ? String(val ?? "") : escapeHtml(val);
    });
  }

  async function pullManifest() {
    const resp = await fetch("/api/assets/manifest", { cache: "no-cache" });
    if (!resp.ok) {
      throw new Error(`Unable to fetch asset manifest (HTTP ${resp.status})`);
    }
    currentManifest = await resp.json();
    return currentManifest;
  }

  async function boot() {
    try {
      window.ReviewApp = window.ReviewApp || {};
      window.ClientCompilerEngine = {
        getManifest: () => currentManifest,
        pullManifest,
        pullTextAsset,
        renderTemplate,
        escapeHtml,
        refreshAssets: async () => {
          const prevVersion = currentManifest ? currentManifest.version : null;
          const next = await pullManifest();
          for (const st of next.styles || []) {
            const css = await pullTextAsset(st.url, st.hash);
            injectCompiledStyle(st.id, css, st.hash);
          }
          for (const [key, meta] of Object.entries(next.templates || {})) {
            const html = await pullTextAsset(meta.url, meta.hash);
            compileTemplate(key, html);
          }
          return { changed: prevVersion !== next.version, manifest: next };
        },
      };

      setBootProgress(15, "Pulling asset manifest...");
      const manifest = await pullManifest();

      setBootProgress(32, "Pulling & compiling stylesheets...");
      for (const st of manifest.styles || []) {
        const css = await pullTextAsset(st.url, st.hash);
        injectCompiledStyle(st.id, css, st.hash);
      }

      setBootProgress(50, "Pulling & compiling webpage templates...");
      for (const [key, meta] of Object.entries(manifest.templates || {})) {
        const html = await pullTextAsset(meta.url, meta.hash);
        compileTemplate(key, html);
      }

      setBootProgress(68, "Pulling & compiling PDF.js engine...");
      for (const v of manifest.vendorScripts || []) {
        const js = await pullTextAsset(v.url, v.hash);
        evaluateCompiledScript(v.id, js);
        if (v.id === "pdfjs" && window.pdfjsLib && v.workerUrl) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${v.workerUrl}?v=${encodeURIComponent(v.hash)}`;
        }
      }

      setBootProgress(82, "Mounting compiled webpage shell...");
      const root = document.getElementById("app-root");
      root.innerHTML = renderTemplate("shell", {
        manifestVersion: manifest.version,
        bundleWindowSec: Math.round((manifest.syncConfig?.bundleWindowMs || 3000) / 1000),
        pollIntervalSec: Math.round((manifest.syncConfig?.pollIntervalMs || 5000) / 1000),
      });

      setBootProgress(92, "Compiling client application modules...");
      for (const mod of manifest.modules || []) {
        const src = await pullTextAsset(mod.url, mod.hash);
        evaluateCompiledScript(mod.name, src);
      }

      setBootProgress(100, "Launching workbench...");
      const bootEl = document.getElementById("boot-screen");
      if (bootEl) bootEl.remove();
      const bootStyle = document.getElementById("boot-inline-style");
      if (bootStyle) bootStyle.remove();
      root.hidden = false;

      if (typeof window.ReviewApp.bootstrap === "function") {
        await window.ReviewApp.bootstrap(manifest);
      }
    } catch (err) {
      console.error("[ClientCompilerEngine] Boot failed:", err);
      setBootProgress(100, `Compile error: ${err.message}`);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
