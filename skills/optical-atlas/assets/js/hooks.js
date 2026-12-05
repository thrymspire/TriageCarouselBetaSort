/* ==========================================================================
   Optical Atlas — Client Hook Registry & Standalone/Hosted Data Adapter
   Zero network requests in standalone mode; optional loopback API hooks
   when running under scripts/serve.py (127.0.0.1).
   ========================================================================== */

const RUNTIME_CONFIG = (() => {
  try {
    const el = document.getElementById("atlas-runtime-config");
    return el ? JSON.parse(el.textContent || "{}") : { mode: "standalone" };
  } catch {
    return { mode: "standalone" };
  }
})();

const OpticalAtlasHooks = (() => {
  const listeners = new Map();
  const customActions = [];
  const cardSections = [];
  let dataAdapter = null;

  function on(event, handler) {
    if (typeof handler !== "function") return () => {};
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => off(event, handler);
  }

  function off(event, handler) {
    listeners.get(event)?.delete(handler);
  }

  function emit(event, payload) {
    const set = listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      try {
        fn(payload);
      } catch (err) {
        console.warn("[OpticalAtlasHooks]", event, err);
      }
    }
  }

  function registerAction(actionDef) {
    if (!actionDef || !actionDef.id || typeof actionDef.onClick !== "function") return;
    const idx = customActions.findIndex(a => a.id === actionDef.id);
    if (idx >= 0) customActions[idx] = actionDef;
    else customActions.push(actionDef);
  }

  function getActions(scope, entry) {
    return customActions.filter(a => {
      const target = a.scope || "all";
      if (target !== "all" && target !== scope) return false;
      return typeof a.when === "function" ? Boolean(a.when(entry)) : true;
    });
  }

  function registerCardSection(renderer) {
    if (typeof renderer === "function") cardSections.push(renderer);
  }

  function getCardSections() {
    return [...cardSections];
  }

  function setDataAdapter(adapter) {
    dataAdapter = adapter;
  }

  function getDataAdapter() {
    return dataAdapter;
  }

  async function dispatchAction(action, entryId, extra = {}) {
    const payload = {
      contextId: D.id,
      action,
      entryId,
      extra,
      timestamp: new Date().toISOString()
    };
    emit("ribbon:action", payload);

    if (dataAdapter && typeof dataAdapter.onAction === "function") {
      try {
        await dataAdapter.onAction(payload);
      } catch (err) {
        console.warn("[OpticalAtlasHooks] adapter.onAction failed", err);
      }
      return;
    }

    if (RUNTIME_CONFIG.mode === "hosted" && RUNTIME_CONFIG.apiBase != null) {
      try {
        await fetch(RUNTIME_CONFIG.apiBase + "/api/hooks/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch {
        // Non-fatal in local workbench mode
      }
    }
  }

  function initHostWorkbench() {
    if (RUNTIME_CONFIG.mode !== "hosted") return;
    const hostControls = document.getElementById("hostControls");
    const switcher = document.getElementById("contextSwitcher");
    const exportBtn = document.getElementById("exportHtmlBtn");
    const note = document.getElementById("runtimeModeNote");
    if (note) {
      note.textContent =
        "Running in local hosted workbench mode (127.0.0.1). Use Export to generate a zero-network standalone HTML artifact.";
    }
    if (!hostControls || !switcher || !exportBtn) return;

    const base = RUNTIME_CONFIG.apiBase || "";
    hostControls.hidden = false;

    fetch(base + "/api/contexts")
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !Array.isArray(data.contexts)) return;
        switcher.replaceChildren();
        for (const item of data.contexts) {
          const opt = document.createElement("option");
          opt.value = item.id;
          opt.textContent = item.title || item.id;
          if (item.id === (RUNTIME_CONFIG.contextId || D.id)) opt.selected = true;
          switcher.append(opt);
        }
        switcher.hidden = data.contexts.length <= 1;
      })
      .catch(() => {});

    switcher.addEventListener("change", () => {
      const next = switcher.value;
      if (!next) return;
      const url = new URL(window.location.href);
      url.searchParams.set("context", next);
      window.location.assign(url.toString());
    });

    exportBtn.addEventListener("click", () => {
      const ctxId = encodeURIComponent(RUNTIME_CONFIG.contextId || D.id);
      window.location.assign(base + "/api/export?id=" + ctxId);
    });

    if (RUNTIME_CONFIG.liveReload && typeof EventSource === "function") {
      try {
        const es = new EventSource(base + "/api/events");
        es.addEventListener("reload", () => {
          window.location.reload();
        });
      } catch {
        // Ignore if SSE unavailable
      }
    }
  }

  return {
    config: RUNTIME_CONFIG,
    on,
    off,
    emit,
    registerAction,
    getActions,
    registerCardSection,
    getCardSections,
    setDataAdapter,
    getDataAdapter,
    dispatchAction,
    initHostWorkbench
  };
})();

window.OpticalAtlasHooks = OpticalAtlasHooks;
