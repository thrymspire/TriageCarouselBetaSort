/*
 * Vanguard v3 Passive Archive Manipulator × Crystal Tactile Glass HUD Client
 * - Hover over any local archive directory, stage whole open dir in-place, swipe-to-folder organize,
 *   live flat Obsidian Properties preview, full Undo (Left/Up/Right), and Live Daily finalization.
 */

(() => {
  const state = {
    attached: false,
    vaultName: "",
    vaultRoot: "",
    manifestPath: "03_Entities/Archive Manifest.md",
    dailyNotePath: "",
    filter: "triage",
    query: "",
    items: [],
    entities: [],
    contractData: null,
    triageQueue: [],
    pendingTotal: 0,
    windowOffset: 0,
    triageIndex: 0,
    savedPickup: null,
    appliedInitialResume: false,
    spectrum: [],
    presets: {},
    decision: {
      sensitivity: "internal",
      disposition: "approve_ingest",
      partition_role: "v_source_stub",
      retention_policy: "seaweedfs_immutable",
      rag_policy: "rag_eligible",
      domain: "research",
      entities: "",
      reviewer_notes: "",
    },
    lastMarkup: "",
    lastTargetPath: "",
    lastOrganizedPath: "",
    lastPeek: null,
    peekRequest: 0,
    lastRenderedCardId: "",
    peekCache: new Map(),
    undoStack: [],
    busy: false,
    markupRequest: 0,
  };

  let carousel = null;

  /* -------------------- Optical Atlas Deep Navy Atmospheric Theme -------------------- */
  function initCausticShader() {
    // Optical Atlas main theme uses crisp CSS radial atmospheric navy (#020617)
    // instead of the legacy magenta WebGL2 caustic grid.
    const saved = localStorage.getItem("optical_atlas_theme") || "aurora";
    applyOpticalAtlasTheme(saved, false);
  }

  let atlasStageDemoMode = false;
  let atlasStageLastUrl = "";

  function applyOpticalAtlasTheme(theme, reloadFrame = true) {
    const valid = ["aurora", "abyss", "arctic", "ocean", "violet"];
    const safe = valid.includes(theme) ? theme : "aurora";
    document.body.setAttribute("data-theme", safe);
    localStorage.setItem("optical_atlas_theme", safe);
    const hudSel = document.getElementById("hud-theme-select");
    const popSel = document.getElementById("atlas-theme-select");
    if (hudSel && hudSel.value !== safe) hudSel.value = safe;
    if (popSel && popSel.value !== safe) popSel.value = safe;
    if (reloadFrame && state.filter === "atlas") {
      refreshEmbeddedAtlasStage(true);
    }
  }

  function buildAtlasPreviewUrl(forceDemo = false) {
    const theme = document.body.getAttribute("data-theme") || "aurora";
    const opts = getAtlasOptions();
    const qs = new URLSearchParams({
      theme,
      view: opts.view || "atlas",
      include_staged: opts.include_staged ? "1" : "0",
      demo: (forceDemo || !state.attached) ? "1" : "0",
    });
    return `/api/atlas/preview?${qs.toString()}`;
  }

  function refreshEmbeddedAtlasStage(forceReload = false) {
    const frame = document.getElementById("atlas-live-frame");
    const heading = document.getElementById("atlas-stage-heading");
    const toggleBtn = document.getElementById("btn-stage-toggle-demo");
    if (!frame) return;
    const useDemo = atlasStageDemoMode || !state.attached;
    const url = buildAtlasPreviewUrl(useDemo);
    if (heading) {
      heading.textContent = useDemo
        ? "Optical Atlas 06 · Interactive 3D Reference Sphere (Hover an archive to project your own files)"
        : `Optical Atlas 06 · Live 3D Bipartite Sphere (${state.vaultName})`;
    }
    if (toggleBtn) {
      toggleBtn.textContent = useDemo ? "◈ Show Live Archive" : "◈ Reference Demo";
    }
    if (forceReload || atlasStageLastUrl !== url) {
      atlasStageLastUrl = url;
      frame.src = `${url}&_t=${Date.now()}`;
    }
  }

  /* -------------------- Pointer-Tracking Specular Glass Sheen -------------------- */
  function initGlassSheenTracking() {
    document.addEventListener("pointermove", (e) => {
      const target = e.target.closest(".glass-panel, .glass-card");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${((e.clientX - rect.left) / Math.max(1, rect.width)) * 100}%`);
      target.style.setProperty("--my", `${((e.clientY - rect.top) / Math.max(1, rect.height)) * 100}%`);
    });
  }

  /* -------------------- Utilities -------------------- */
  function fmtBytes(n) {
    if (!n || n <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    let val = n, i = 0;
    while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
    return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function obsidianUri(relPath) {
    return `obsidian://open?vault=${encodeURIComponent(state.vaultName || "Archive")}&file=${encodeURIComponent(relPath)}`;
  }

  function setToast(msg) {
    document.getElementById("ingest-toast").textContent = msg;
  }

  /* -------------------- Data Loading -------------------- */
  async function refreshAll() {
    // Load Status first (or in parallel with current windowOffset) so Pickup Resume works immediately!
    const [triRes, statusRes] = await Promise.all([
      fetch(`/api/triage/queue?limit=25&offset=${encodeURIComponent(state.windowOffset)}`),
      fetch("/api/status"),
    ]);
    if (!triRes.ok || !statusRes.ok) {
      throw new Error("Core Vanguard triage/status services could not be loaded");
    }
    let triage = await triRes.json();
    const status = await statusRes.json();

    // If launched via `./vanguard resume` or `./vanguard hud --resume`, jump straight to saved offset once!
    if (!state.appliedInitialResume && status.resume_hint && Number(status.resume_hint.resume_offset || 0) !== state.windowOffset) {
      state.appliedInitialResume = true;
      state.windowOffset = Math.max(0, Number(status.resume_hint.resume_offset || 0));
      if (status.resume_hint.subdir_filter) {
        const subInp = document.getElementById("stage-subdir-input");
        if (subInp) subInp.value = status.resume_hint.subdir_filter;
      }
      if (status.resume_hint.decision_defaults && typeof status.resume_hint.decision_defaults === "object") {
        state.decision = { ...state.decision, ...status.resume_hint.decision_defaults };
      }
      const r2 = await fetch(`/api/triage/queue?limit=25&offset=${encodeURIComponent(state.windowOffset)}`);
      if (r2.ok) triage = await r2.json();
    } else if (state.windowOffset > 0 && !(triage.queue || []).length && Number(triage.pending_count || 0) > 0) {
      state.windowOffset = Math.max(0, Number(triage.pending_count) - 1);
      const r2 = await fetch(`/api/triage/queue?limit=25&offset=${encodeURIComponent(state.windowOffset)}`);
      if (r2.ok) triage = await r2.json();
    }

    state.attached = Boolean(status.attached);
    state.vaultName = status.vault_name || "";
    state.vaultRoot = status.vault_root || "";
    state.manifestPath = status.manifest_path || "03_Entities/Archive Manifest.md";
    state.dailyNotePath = status.daily_note_path || "";
    state.savedPickup = status.saved_pickup || null;
    state.triageQueue = triage.queue || [];
    state.pendingTotal = Number(triage.pending_count ?? state.triageQueue.length);
    state.spectrum = triage.spectrum || [];
    state.presets = triage.presets || {};
    state.triageIndex = Math.min(state.triageIndex, Math.max(0, state.triageQueue.length - 1));

    if (carousel) {
      const currentActiveId = carousel.getSnapshot().activeItem?.id;
      const mapped = state.triageQueue.map((item) => ({
        ...item,
        id: item.rel_path,
        type: item.media_class || "file",
      }));
      carousel.ingest(mapped, currentActiveId);
    }

    const resumeBtn = document.getElementById("btn-resume-pickup");
    if (resumeBtn) {
      const latest = state.savedPickup?.latest;
      if (latest && latest.target_root) {
        const cardNum = Number(latest.window_offset || 0) + 1;
        resumeBtn.hidden = false;
        resumeBtn.textContent = `▶ Pickup Saved (${latest.archive_name} · #${cardNum})`;
      } else {
        resumeBtn.hidden = true;
      }
    }

    const targetInp = document.getElementById("target-archive-input");
    if (targetInp && document.activeElement !== targetInp && state.vaultRoot) {
      targetInp.value = state.vaultRoot;
    }

    const scan = status.open_dir_scan || {};
    const hoverBadge = document.getElementById("hover-state-badge");
    const openSummary = document.getElementById("open-dir-summary");
    if (state.attached) {
      hoverBadge.textContent = `HOVERING: ${state.vaultName}`;
      hoverBadge.className = "tactile-badge badge-mint";
      openSummary.innerHTML =
        `Open directory scan: <strong>${scan.file_count || 0} unorganized file(s)</strong> across <strong>${scan.folder_count || 0} folder(s)</strong> (${fmtBytes(scan.total_bytes || 0)}) · Click <strong>⚡ Stage Whole Open Dir</strong> to load into the swipe deck.`;
      document.getElementById("vault-subtitle").textContent =
        `Hovered Archive: ${state.vaultRoot} · Passive Mode (Zero Tool Code Injected)`;
    } else {
      hoverBadge.textContent = "UNATTACHED — PICK ARCHIVE";
      hoverBadge.className = "tactile-badge badge-amber";
      openSummary.innerHTML =
        `Enter any local archive folder path and click <strong>◎ Hover Dir</strong>, then <strong>⚡ Stage Whole Open Dir</strong> to organize files into <code>02_Files/&lt;Domain&gt;/&lt;Media&gt;/</code>.`;
      document.getElementById("vault-subtitle").textContent =
        "Passive Archive Manipulator · Enter a target directory path below to hover";
    }

    document.getElementById("btn-stage-whole-dir").disabled = !state.attached;
    document.getElementById("btn-save-position").disabled = !state.attached;
    document.getElementById("btn-finalize-archive").disabled = !state.attached;
    document.getElementById("btn-run-verify").disabled = !state.attached;

    document.getElementById("badge-loopback").textContent = `${status.bind} LOOPBACK LOCKED`;

    const auditEl = document.getElementById("badge-audit");
    if (!state.attached) {
      auditEl.textContent = "AUDIT: WAITING FOR DIR";
      auditEl.className = "tactile-badge badge-amber";
    } else if (status.audit.strict_clean) {
      auditEl.textContent = "AUDIT: STRICT PASS";
      auditEl.className = "tactile-badge badge-mint";
    } else if (status.audit.clean) {
      auditEl.textContent = `AUDIT: PASS (${status.audit.warning_count} WARN)`;
      auditEl.className = "tactile-badge badge-amber";
    } else {
      auditEl.textContent = `AUDIT: ${status.audit.error_count} ERR`;
      auditEl.className = "tactile-badge badge-crimson";
    }

    document.getElementById("badge-rag").textContent =
      `ORGANIZED: ${status.pipeline.organized_total} · RAG HOOK: ${status.pipeline.rag_pending}`;

    document.getElementById("stat-triage").textContent = state.pendingTotal;
    document.getElementById("tab-triage-count").textContent = state.pendingTotal;
    document.getElementById("stat-quarantine").textContent =
      `${triage.quarantined_count} quarantined · ${triage.deferred_count} deferred · ${triage.trashed_count || 0} staged trash`;
    const qBadge = document.getElementById("quarantine-count-badge");
    if (qBadge) qBadge.textContent = `QUARANTINED SENSITIVE: ${triage.quarantined_count}`;
    const qBtn = document.getElementById("btn-export-quarantine");
    if (qBtn) qBtn.disabled = !state.attached || triage.quarantined_count === 0;

    const p = status.stats.partitions;
    document.getElementById("stat-u").textContent = p.U_entities;
    document.getElementById("stat-manifest").textContent = status.manifest_exists
      ? "Archive Manifest.md ✓ (U)"
      : "Manifest pending finalize";
    document.getElementById("stat-v").textContent = p.V_sources;
    document.getElementById("stat-daily").textContent = status.daily_ready
      ? `Live Daily ✓ (${status.daily_note_path})`
      : "Live Daily pending finalize";
    document.getElementById("stat-blobs").textContent =
      `${status.storage.organized_count} · ${fmtBytes(status.storage.organized_bytes)}`;
    document.getElementById("stat-edges").textContent =
      `${status.stats.edges.V_to_U} V→U · ${status.stats.edges.U_to_V} U→V · ${p.V_daily} daily`;

    const manLink = document.getElementById("link-open-manifest");
    const dayLink = document.getElementById("link-open-daily");
    if (manLink) manLink.href = obsidianUri(state.manifestPath);
    if (dayLink) dayLink.href = obsidianUri(state.dailyNotePath);

    renderRadioSpectrum();
    renderCurrentView();

    // Load secondary catalog & contract panels asynchronously without blocking the Swipe Deck
    Promise.all([fetch("/api/catalog"), fetch("/api/contract")])
      .then(async ([catRes, conRes]) => {
        if (catRes.ok) {
          const catalog = await catRes.json();
          state.items = catalog.items || [];
          state.entities = catalog.entities || [];
        }
        if (conRes.ok) {
          state.contractData = await conRes.json();
        }
        if (state.filter !== "triage") renderGrid();
      })
      .catch(() => {});
  }

  /* -------------------- Full-Spectrum Radio Matrix & Live Flat Markup -------------------- */
  function renderRadioSpectrum() {
    const container = document.getElementById("radio-spectrum");
    if (!container || !state.spectrum.length) return;

    container.innerHTML = state.spectrum
      .map((group) => {
        const currentVal = state.decision[group.key];
        const pills = group.options
          .map((opt) => {
            const checked = currentVal === opt.value;
            return `
            <label class="tactile-radio tone-${escapeHtml(opt.tone)} ${checked ? "is-checked" : ""}">
              <input type="radio" name="dec_${escapeHtml(group.key)}" value="${escapeHtml(opt.value)}" ${checked ? "checked" : ""} />
              <span class="radio-dot"></span>
              <span>${escapeHtml(opt.label)}</span>
            </label>`;
          })
          .join("");
        return `
        <div class="radio-group">
          <span class="radio-group-label">${escapeHtml(group.label)}</span>
          <div class="radio-pills">${pills}</div>
        </div>`;
      })
      .join("");

    container.querySelectorAll("input[type=radio]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const key = inp.name.replace(/^dec_/, "");
        state.decision[key] = inp.value;
        if (key === "sensitivity" && inp.value === "strictly_confidential") {
          state.decision.disposition = "quarantine_sensitive";
          state.decision.rag_policy = "rag_blocked";
          state.decision.retention_policy = "purge_candidate";
        }
        renderRadioSpectrum();
        refreshLiveMarkup();
      });
    });
  }

  function getActiveTriageItem() {
    if (carousel) {
      const active = carousel.getSnapshot().activeItem;
      if (active) return active;
    }
    return state.triageQueue[state.triageIndex] || null;
  }

  function applyRecommendedForCurrentCard() {
    const item = getActiveTriageItem();
    if (!item) return;
    const rec = item.recommended_decision || state.presets.safe_research || {};
    state.decision = {
      ...state.decision,
      ...rec,
      entities: document.getElementById("triage-entities").value.trim(),
      reviewer_notes: document.getElementById("triage-notes").value.trim(),
    };
    renderRadioSpectrum();
    refreshLiveMarkup();
  }

  async function refreshLiveMarkup() {
    const request = ++state.markupRequest;
    const item = getActiveTriageItem();
    const codeEl = document.getElementById("markup-preview-code");
    const targetEl = document.getElementById("markup-target-path");
    const folderEl = document.getElementById("markup-folder-path");
    if (!item) {
      state.lastMarkup = "";
      state.lastTargetPath = "";
      state.lastOrganizedPath = "";
      folderEl.textContent = "File Folder: (no file staged)";
      targetEl.textContent = "Stub Note: (no file staged)";
      codeEl.textContent = "Hover over an archive directory and click ⚡ Stage Whole Open Dir to preview flat Obsidian YAML + target folders...";
      return;
    }

    const payload = {
      rel_path: item.rel_path,
      decision: {
        ...state.decision,
        entities: document.getElementById("triage-entities").value.trim(),
        reviewer_notes: document.getElementById("triage-notes").value.trim(),
      },
    };
    try {
      const res = await fetch("/api/triage/markup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (request !== state.markupRequest) return;
      if (!res.ok) throw new Error(data.error || "Markup preview unavailable");
      state.lastMarkup = data.markdown || "";
      state.lastTargetPath = data.target_path || "";
      state.lastOrganizedPath = data.organized_file_path || "";
      folderEl.textContent = `File Folder: ${state.lastOrganizedPath || "(stub-only / no file move)"}`;
      targetEl.textContent = `Stub Note: ${state.lastTargetPath} (${data.partition})`;
      codeEl.textContent = state.lastMarkup;
    } catch (error) {
      if (request !== state.markupRequest) return;
      state.lastMarkup = "";
      state.lastTargetPath = "";
      folderEl.textContent = "File Folder: preview unavailable";
      targetEl.textContent = "Stub Note: preview unavailable";
      codeEl.textContent = String(error);
    }
  }

  /* -------------------- Timed 4-Way Rotating Triage Carousel Rendering -------------------- */
  function prefetchCardPeeks(items) {
    for (const item of items || []) {
      if (!item || !item.rel_path || state.peekCache.has(item.rel_path)) continue;
      state.peekCache.set(item.rel_path, null);
      fetch(`/api/triage/peek?path=${encodeURIComponent(item.rel_path)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((peek) => {
          if (peek) {
            state.peekCache.set(item.rel_path, peek);
            const cur = getActiveTriageItem();
            if (cur && cur.rel_path === item.rel_path) {
              applyPeekToCard(peek);
            }
          } else {
            state.peekCache.delete(item.rel_path);
          }
        })
        .catch(() => {
          state.peekCache.delete(item.rel_path);
        });
    }
  }

  function applyPeekToCard(peek) {
    state.lastPeek = peek;
    const idStrip = document.getElementById("card-identity-strip");
    if (idStrip) {
      const mod = peek.modified_at ? peek.modified_at.slice(0, 10) : "";
      const extra = peek.metadata?.page_count
        ? ` · ${peek.metadata.page_count}p`
        : peek.metadata?.width
          ? ` · ${peek.metadata.width}×${peek.metadata.height}`
          : "";
      idStrip.innerHTML = `<span class="id-magic">${escapeHtml(peek.magic_type)}</span> · <span>${escapeHtml(peek.rel_path)}</span> · <span>${fmtBytes(peek.size_bytes)}${escapeHtml(extra)}</span>${mod ? ` · <span>mod:${escapeHtml(mod)}</span>` : ""}`;
    }
    const previewEl = document.getElementById("card-preview");
    if (previewEl) {
      previewEl.innerHTML = buildUniversalPreviewHtml(peek, false);
    }
  }

  function renderCarouselSnapshot(snap) {
    // 1. Telemetry strip: FSM state, rAF timer bar, rolling latency, holding queue
    const fsmEl = document.getElementById("carousel-fsm-badge");
    if (fsmEl) {
      fsmEl.textContent = snap.state;
      fsmEl.className =
        snap.state === "INSPECT_LOCKED"
          ? "tactile-badge badge-purple"
          : snap.state === "VECTOR_DRAGGING"
            ? "tactile-badge badge-magenta"
            : snap.state === "COMMIT_TRANSITION"
              ? "tactile-badge badge-mint"
              : snap.state === "TIMEOUT_REQUEUE"
                ? "tactile-badge badge-amber"
                : "tactile-badge badge-cyan";
    }
    const timerEl = document.getElementById("carousel-timer-readout");
    if (timerEl) {
      timerEl.textContent =
        snap.state === "INSPECT_LOCKED"
          ? "LOCKED"
          : snap.autoRotateEnabled
            ? `${(snap.remainingMs / 1000).toFixed(1)}s`
            : "PAUSED";
    }
    const fillEl = document.getElementById("carousel-timer-fill");
    if (fillEl) fillEl.style.width = `${Math.round(snap.progress * 100)}%`;

    const latEl = document.getElementById("carousel-latency-chip");
    if (latEl) {
      latEl.textContent = snap.metrics.commits
        ? `Latency: ${snap.metrics.rollingLatencyMs}ms (${snap.metrics.commits})`
        : "Latency: —";
    }

    const autoBtn = document.getElementById("btn-toggle-autorotate");
    if (autoBtn) autoBtn.textContent = snap.autoRotateEnabled ? "⏱ Auto 4s: ON" : "⏱ Auto 4s: OFF";

    const holdBtn = document.getElementById("btn-release-holding");
    const holdCount = document.getElementById("holding-count");
    if (holdBtn && holdCount) {
      holdCount.textContent = String(snap.holdingQueue.length);
      holdBtn.hidden = snap.holdingQueue.length === 0;
    }

    // 2. Dynamic 4-Way Schema HUD Compass Badges (morph during INSPECT_LOCKED, detent on VECTOR_DRAGGING)
    const isInspect = snap.state === "INSPECT_LOCKED";
    const schema = snap.activeSchema || {};
    for (const dir of ["UP", "DOWN", "LEFT", "RIGHT"]) {
      const key = dir.toLowerCase();
      const btn = document.getElementById(`hud-${key}`);
      const lbl = document.getElementById(`hud-${key}-label`);
      const spec = schema[dir];
      if (!btn || !lbl || !spec) continue;
      lbl.textContent = isInspect ? spec.inspectLabel : spec.label;
      btn.className = `compass-hud compass-${key} tone-${spec.tone}`;
      btn.classList.toggle("is-morphed", isInspect);
      const isDetent = snap.state === "VECTOR_DRAGGING" && snap.drag.lockedAxis === dir;
      btn.classList.toggle("is-detent", isDetent);
      btn.classList.toggle("is-commit-ready", isDetent && snap.drag.wouldCommit);
      btn.disabled = !snap.activeItem || snap.state === "COMMIT_TRANSITION";
    }

    // 3. Off-stage N+1 / N+2 Prefetch Stack
    const stackEl = document.getElementById("prefetch-stack");
    if (stackEl) {
      stackEl.innerHTML = (snap.prefetchItems || [])
        .map(
          (pf, idx) =>
            `<div class="prefetch-ghost depth-${idx + 1}"><span>N+${idx + 1} · ${escapeHtml(String(pf.media_class || pf.type || "file").toUpperCase())} · ${escapeHtml(pf.filename)}</span></div>`
        )
        .join("");
    }

    // 4. Active Center Card state, transform, stamps, and INSPECT_LOCKED expansion
    const emptyEl = document.getElementById("triage-empty");
    const cardEl = document.getElementById("swipe-card");
    const lockBadge = document.getElementById("card-lock-badge");
    document.getElementById("swipe-arena").classList.toggle("is-empty", !snap.activeItem);
    document.getElementById("btn-swipe-undo").disabled = state.undoStack.length === 0;

    if (!snap.activeItem) {
      state.lastRenderedCardId = "";
      emptyEl.hidden = false;
      cardEl.hidden = true;
      const desc = document.getElementById("triage-empty-desc");
      if (desc) {
        desc.innerHTML = snap.holdingQueue.length
          ? `Active ring clear — <strong>${snap.holdingQueue.length} item(s)</strong> are parked in the static <code>HOLDING_QUEUE</code>. Click <strong>⏸ Holding (Release)</strong> above to review them.`
          : state.attached
            ? `No files currently staged for <code>${escapeHtml(state.vaultName)}</code>. Click <strong>⚡ Stage Whole Open Dir</strong> above or <strong>☀ Finalize &amp; Live Daily</strong> to detach.`
            : `Enter any local archive path above, click <strong>◎ Hover Dir</strong>, then click <strong>⚡ Stage Whole Open Dir</strong>.`;
      }
      refreshLiveMarkup();
      return;
    }

    emptyEl.hidden = true;
    cardEl.hidden = false;
    cardEl.classList.toggle("is-inspect-locked", isInspect);
    cardEl.classList.toggle("is-dragging", snap.state === "VECTOR_DRAGGING");
    if (lockBadge) {
      lockBadge.hidden = !isInspect;
      lockBadge.textContent = `🔒 INSPECT (${snap.inspectSource.toUpperCase()})`;
    }

    // Update stamps & transform
    const stUp = document.getElementById("stamp-up");
    const stDown = document.getElementById("stamp-down");
    const stLeft = document.getElementById("stamp-left");
    const stRight = document.getElementById("stamp-right");
    if (stUp && schema.UP) stUp.textContent = `↑ ${schema.UP.label}`;
    if (stDown && schema.DOWN) stDown.textContent = `↓ ${schema.DOWN.label}`;
    if (stLeft && schema.LEFT) stLeft.textContent = `← ${schema.LEFT.label}`;
    if (stRight && schema.RIGHT) stRight.textContent = `${schema.RIGHT.label} →`;

    cardEl.classList.remove("fly-left", "fly-right", "fly-up", "fly-down");
    if (snap.state === "COMMIT_TRANSITION" && snap.exitDirection) {
      cardEl.style.transform = "";
      cardEl.classList.add(`fly-${snap.exitDirection.toLowerCase()}`);
    } else if (snap.state === "VECTOR_DRAGGING") {
      const { dx, dy, lockedAxis } = snap.drag;
      cardEl.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.04}deg)`;
      cardEl.style.opacity = "1";
      if (stRight) stRight.style.opacity = lockedAxis === "RIGHT" ? String(Math.min(1, Math.abs(dx) / 80)) : "0";
      if (stLeft) stLeft.style.opacity = lockedAxis === "LEFT" ? String(Math.min(1, Math.abs(dx) / 80)) : "0";
      if (stUp) stUp.style.opacity = lockedAxis === "UP" ? String(Math.min(1, Math.abs(dy) / 80)) : "0";
      if (stDown) stDown.style.opacity = lockedAxis === "DOWN" ? String(Math.min(1, Math.abs(dy) / 80)) : "0";
    } else {
      cardEl.style.transform = "";
      cardEl.style.opacity = "1";
      [stUp, stDown, stLeft, stRight].forEach((el) => { if (el) el.style.opacity = "0"; });
    }

    // Only rebuild heavy card preview DOM when the active card ID actually changes!
    if (state.lastRenderedCardId !== snap.activeItem.id) {
      state.lastRenderedCardId = snap.activeItem.id;
      renderActiveCardContent(snap.activeItem, snap);
    }
  }

  function renderActiveCardContent(item, snap) {
    document.getElementById("card-media-badge").textContent =
      `STAGED · ${String(item.media_class || item.type || "file").toUpperCase()}${item.deferCount ? ` · HOP ${item.deferCount}` : ""}`;
    document.getElementById("card-counter").textContent =
      `${state.windowOffset + (snap?.activeIndex || 0) + 1} / ${state.pendingTotal || state.triageQueue.length}`;

    const alertEl = document.getElementById("card-sensitive-alert");
    if (item.sensitivity_hints && item.sensitivity_hints.length) {
      alertEl.hidden = false;
      alertEl.innerHTML = `<strong>⚠ SENSITIVE HINT DETECTED:</strong> ${escapeHtml(item.sensitivity_hints.join(" · "))}<br/>Schema adapted: <strong>RIGHT → Quarantine PII</strong> · <strong>UP → Private Local-Only</strong>.`;
    } else {
      alertEl.hidden = true;
    }

    const cachedPeek = state.peekCache.get(item.rel_path);
    if (cachedPeek) {
      applyPeekToCard(cachedPeek);
    } else {
      const previewEl = document.getElementById("card-preview");
      const idStrip = document.getElementById("card-identity-strip");
      if (idStrip) {
        idStrip.innerHTML = `<span class="id-magic">${escapeHtml(item.content_type || item.media_class)}</span> · <span>${escapeHtml(item.rel_path)}</span> · <span>${fmtBytes(item.size_bytes)}</span>`;
      }
      const previewUrl = `/api/triage/preview?path=${encodeURIComponent(item.rel_path)}`;
      if (item.media_class === "photo") {
        previewEl.innerHTML = `<img src="${previewUrl}" alt="${escapeHtml(item.title)}" draggable="false" />`;
      } else if (item.preview_excerpt) {
        previewEl.innerHTML = `<pre class="preview-scroll">${escapeHtml(item.preview_excerpt)}</pre>`;
      } else {
        previewEl.innerHTML = `<span class="card-preview-icon">Loading fast preview for ${escapeHtml(item.filename)}...</span>`;
      }
      loadCardPeek(item);
    }

    document.getElementById("card-title").textContent = `${item.title} (${item.filename})`;
    document.getElementById("card-excerpt").textContent =
      `Origin: ${item.rel_path} · ${item.preview_excerpt || `MIME: ${item.content_type}`}`;

    const chips = [
      `→ ${item.recommended_folder || "02_Files/"}`,
      fmtBytes(item.size_bytes),
      `sha:${(item.sha256 || "on-swipe").slice(0, 10)}`,
      ...(item.folder_entities || []).map((e) => `hub:${e}`),
    ];
    if (item.metadata?.page_count) chips.push(`${item.metadata.page_count} pages`);
    if (item.metadata?.width) chips.push(`${item.metadata.width}×${item.metadata.height}`);
    document.getElementById("card-chips").innerHTML = chips
      .map((c) => `<span class="meta-chip">${escapeHtml(c)}</span>`)
      .join("");

    applyRecommendedForCurrentCard();
  }

  function renderTriageDeck() {
    if (carousel) {
      renderCarouselSnapshot(carousel.getSnapshot());
    }
  }

  function buildUniversalPreviewHtml(peek, large = false) {
    const rawUrl = `/api/triage/preview?path=${encodeURIComponent(peek.rel_path)}`;
    const kind = peek.preview_kind || "binary";

    if (kind === "image") {
      return `<img class="${large ? "inspector-media" : ""}" src="${rawUrl}" alt="${escapeHtml(peek.filename)}" draggable="false" />`;
    }
    if (kind === "pdf") {
      return `<iframe class="${large ? "preview-frame-large" : "preview-frame"}" src="${rawUrl}#toolbar=${large ? 1 : 0}&navpanes=0&view=FitH" title="${escapeHtml(peek.filename)}"></iframe>`;
    }
    if (kind === "html") {
      return `<iframe class="${large ? "preview-frame-large" : "preview-frame"}" sandbox="" src="${rawUrl}" title="${escapeHtml(peek.filename)}"></iframe>`;
    }
    if (kind === "audio") {
      return `<div class="preview-audio-wrap"><span class="tactile-badge badge-cyan">AUDIO · ${escapeHtml(peek.magic_type)}</span><audio controls preload="metadata" src="${rawUrl}"></audio></div>`;
    }
    if (kind === "video") {
      return `<video class="${large ? "preview-video-large" : "preview-video"}" controls muted preload="metadata" src="${rawUrl}"></video>`;
    }
    if (kind === "table" && peek.table) {
      const ths = (peek.table.headers || []).map((h) => `<th>${escapeHtml(h)}</th>`).join("");
      const trs = (peek.table.rows || [])
        .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`)
        .join("");
      return `<div class="preview-table-wrap ${large ? "preview-table-wrap-large" : ""}"><table class="preview-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
    }
    if (kind === "archive" && (peek.archive_entries || []).length) {
      const rows = peek.archive_entries
        .map((e) => `<li><span>${e.is_dir ? "📁 " : "📄 "}${escapeHtml(e.name)}</span><span>${fmtBytes(e.size_bytes)}</span></li>`)
        .join("");
      return `<ul class="preview-archive-list ${large ? "preview-scroll-large" : ""}">${rows}</ul>`;
    }
    if (kind === "text") {
      const note = peek.truncated ? "\n\n--- [fast preview truncated at 16 KB; press Space or open raw to inspect full file] ---" : "";
      return `<pre class="preview-scroll ${large ? "preview-scroll-large" : ""}">${escapeHtml((peek.text_preview || "(empty text file)") + note)}</pre>`;
    }
    // Binary fallback: magic signature + printable strings + hex dump
    const stringsBlock = (peek.strings_preview || []).length
      ? `PRINTABLE STRINGS PEEK:\n${peek.strings_preview.map((s) => `  • ${s}`).join("\n")}\n\n`
      : "";
    return `<pre class="preview-scroll ${large ? "preview-scroll-large" : ""}">DETECTED TYPE: ${escapeHtml(peek.magic_type)} (${escapeHtml(peek.content_type)})\nSIZE: ${fmtBytes(peek.size_bytes)}\n\n${escapeHtml(stringsBlock)}FIRST 256 BYTES (HEX / ASCII):\n${escapeHtml(peek.hex_preview || "(empty)")}</pre>`;
  }

  async function loadCardPeek(item) {
    const reqId = ++state.peekRequest;
    state.lastPeek = null;
    try {
      const res = await fetch(`/api/triage/peek?path=${encodeURIComponent(item.rel_path)}`);
      if (!res.ok) return;
      const peek = await res.json();
      if (reqId !== state.peekRequest) return;
      state.lastPeek = peek;

      const idStrip = document.getElementById("card-identity-strip");
      if (idStrip) {
        const mod = peek.modified_at ? peek.modified_at.slice(0, 10) : "";
        const extra = peek.metadata?.page_count
          ? ` · ${peek.metadata.page_count}p`
          : peek.metadata?.width
            ? ` · ${peek.metadata.width}×${peek.metadata.height}`
            : "";
        idStrip.innerHTML = `<span class="id-magic">${escapeHtml(peek.magic_type)}</span> · <span>${escapeHtml(peek.rel_path)}</span> · <span>${fmtBytes(peek.size_bytes)}${escapeHtml(extra)}</span>${mod ? ` · <span>mod:${escapeHtml(mod)}</span>` : ""}`;
      }

      const previewEl = document.getElementById("card-preview");
      if (previewEl) {
        previewEl.innerHTML = buildUniversalPreviewHtml(peek, false);
      }
    } catch {
      // Keep fallback card preview cleanly on error
    }
  }

  function openCardQuickLook() {
    const item = getActiveTriageItem();
    if (!item) return;
    const backdrop = document.getElementById("inspector-backdrop");
    if (!backdrop.hidden) {
      backdrop.hidden = true;
      return;
    }
    const peek = state.lastPeek || {
      rel_path: item.rel_path,
      filename: item.filename,
      media_class: item.media_class,
      content_type: item.content_type,
      size_bytes: item.size_bytes,
      magic_type: item.content_type,
      preview_kind: item.media_class === "photo" ? "image" : "text",
      text_preview: item.preview_excerpt || "",
    };
    const rawUrl = `/api/triage/preview?path=${encodeURIComponent(item.rel_path)}`;
    document.getElementById("inspector-kind").textContent = `QUICK LOOK · ${String(peek.magic_type || item.media_class).toUpperCase()}`;
    document.getElementById("inspector-title").textContent = `${item.filename} (${fmtBytes(item.size_bytes)})`;

    const parts = [
      buildUniversalPreviewHtml(peek, true),
      `<div class="drop-controls" style="margin-top:12px">
        <a class="tactile-pill pill-primary" href="${rawUrl}" target="_blank" rel="noopener">Open Raw File in New Tab ↗</a>
        <button class="tactile-pill action-quarantine" id="ql-quarantine" type="button">✕ Quarantine (←)</button>
        <button class="tactile-pill action-trash" id="ql-trash" type="button">🗑 Stage Trash (↓)</button>
        <button class="tactile-pill action-approve" id="ql-approve" type="button">✓ Organize (→)</button>
      </div>`,
      `<dl class="inspector-kv">
        <dt>Archive Relative Path</dt><dd>${escapeHtml(item.rel_path)}</dd>
        <dt>Detected File Type</dt><dd>${escapeHtml(peek.magic_type || "—")} (${escapeHtml(peek.content_type || "—")})</dd>
        <dt>Size / Modified</dt><dd>${fmtBytes(item.size_bytes)} · ${escapeHtml(peek.modified_at || "—")}</dd>
        <dt>Target Organized Folder</dt><dd>${escapeHtml(state.lastOrganizedPath || item.recommended_folder || "—")}</dd>
        <dt>SHA-256</dt><dd>${escapeHtml(item.sha256 || "computed on swipe")}</dd>
        <dt>Extracted Metadata</dt><dd>${escapeHtml(JSON.stringify(peek.metadata || item.metadata || {}))}</dd>
      </dl>`,
    ];
    document.getElementById("inspector-body").innerHTML = parts.join("");
    document.getElementById("ql-quarantine")?.addEventListener("click", () => {
      backdrop.hidden = true;
      executeSwipe("quarantine_sensitive");
    });
    document.getElementById("ql-trash")?.addEventListener("click", () => {
      backdrop.hidden = true;
      executeSwipe("stage_trash");
    });
    document.getElementById("ql-approve")?.addEventListener("click", () => {
      backdrop.hidden = true;
      executeSwipe("approve_ingest");
    });
    backdrop.hidden = false;
  }

  async function dispatchBackendDecision(item, disposition, decisionPatch = {}) {
    if (!item) return;
    if (disposition === "requeue_local") {
      const nextHop = (item.deferCount || 0) + 1;
      setToast(
        nextHop >= 2
          ? `DEFER LIMIT REACHED (${nextHop} hops): ${item.filename} routed to static HOLDING_QUEUE.`
          : `SNOOZED (${nextHop}/2): ${item.filename} re-queued at tail of carousel.`
      );
      return;
    }

    const res = await fetch("/api/triage/decide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rel_path: item.rel_path,
        decision: {
          ...state.decision,
          ...decisionPatch,
          disposition,
          entities: document.getElementById("triage-entities").value.trim(),
          reviewer_notes: document.getElementById("triage-notes").value.trim(),
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setToast(`Triage error: ${data.error || res.statusText}`);
      return;
    }
    if (data.undo) state.undoStack.push(data.undo);
    if (disposition === "quarantine_sensitive") {
      setToast(`QUARANTINED -> ${data.moved_to} (redacted; excluded from Obsidian & RAG). Press Z to undo.`);
    } else if (disposition === "stage_trash") {
      setToast(`STAGED FOR MANUAL TRASH -> ${data.moved_to} (never auto-deleted; press Z to undo).`);
    } else if (disposition === "defer_hold") {
      setToast(`DEFERRED -> ${data.moved_to}. Press Z to undo.`);
    } else {
      setToast(`ORGANIZED -> ${data.organized_path || data.markup_path} | Manifest & Live Daily updated! Press Z to undo.`);
    }
    document.getElementById("triage-notes").value = "";
    // Refresh metrics & top up ring buffer when getting low
    state.pendingTotal = Math.max(0, state.pendingTotal - 1);
    document.getElementById("stat-triage").textContent = state.pendingTotal;
    document.getElementById("tab-triage-count").textContent = state.pendingTotal;
    if (carousel && carousel.getSnapshot().ringBuffer.length <= 5) {
      refreshAll().catch(() => {});
    }
  }

  async function executeSwipe(disposition) {
    const item = getActiveTriageItem();
    if (!item) return;
    if (disposition === "approve_ingest" && carousel) {
      carousel.commit("RIGHT");
    } else if (disposition === "stage_trash" && carousel) {
      carousel.commit("DOWN");
    } else if (disposition === "defer_hold" && carousel) {
      carousel.commit("LEFT");
    } else {
      // Direct Quarantine PII override
      await dispatchBackendDecision(item, "quarantine_sensitive", {
        sensitivity: "strictly_confidential",
        rag_policy: "rag_blocked",
        retention_policy: "purge_candidate",
      });
      await refreshAll();
    }
  }

  async function undoLastSwipe() {
    if (!state.undoStack.length || state.busy) return;
    state.busy = true;
    const undo = state.undoStack[state.undoStack.length - 1];
    try {
      const res = await fetch("/api/triage/undo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ undo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || res.statusText);
      state.undoStack.pop();
      setToast(`UNDO: restored ${data.restored} back into the Triage Carousel & synced Archive Manifest.`);
      await refreshAll();
    } catch (error) {
      setToast(`Undo failed: ${error}`);
    } finally {
      state.busy = false;
    }
  }

  function initCarouselMachine() {
    if (!window.VanguardCarousel) return;
    carousel = window.VanguardCarousel.useTriageCarousel({
      durationMs: 4000,
      hoverGraceMs: 400,
      tapMaxMovePx: 10,
      tapMaxDurationMs: 250,
      axisLockThresholdPx: 18,
      commitDistancePx: 80,
      commitVelocityPxPerMs: 0.5,
      commitTransitionMs: 180,
      maxDeferHops: 2,
      prefetchCount: 2,
      autoRotateEnabled: true,
      onPrefetch: (items) => prefetchCardPeeks(items),
      onTimeoutRequeue: (item, movedToHolding) => {
        setToast(
          movedToHolding
            ? `TIMEOUT HYSTERESIS: ${item.filename} deferred 2x -> routed to static HOLDING_QUEUE.`
            : `AUTO-DEFER (4.0s): ${item.filename} rotated to back of ring (hop ${item.deferCount}/2).`
        );
      },
      onCommit: async (item, _dir, spec) => {
        await dispatchBackendDecision(item, spec.disposition, spec.decisionPatch || {});
      },
      onChange: (snap) => renderCarouselSnapshot(snap),
    });

    // Bind Unified Pointer Events directly to active center card (touch-action: none)
    const card = document.getElementById("swipe-card");
    if (!card) return;
    card.addEventListener("pointerenter", (e) => carousel.pointerHandlers.onPointerEnter(e));
    card.addEventListener("pointerleave", (e) => carousel.pointerHandlers.onPointerLeave(e));
    card.addEventListener("pointerdown", (e) => {
      if (card.hidden) return;
      if (e.target.closest("button, a, audio, video, iframe, .preview-scroll, .preview-table-wrap, .preview-archive-list")) {
        return;
      }
      try { card.setPointerCapture(e.pointerId); } catch {}
      carousel.pointerHandlers.onPointerDown(e);
    });
    card.addEventListener("pointermove", (e) => carousel.pointerHandlers.onPointerMove(e));
    card.addEventListener("pointerup", (e) => carousel.pointerHandlers.onPointerUp(e));
    card.addEventListener("pointercancel", (e) => carousel.pointerHandlers.onPointerCancel(e));
  }

  /* -------------------- View Switching & Organized Catalog Rendering -------------------- */
  function renderCurrentView() {
    const isTriage = state.filter === "triage";
    const isAtlas = state.filter === "atlas";
    document.getElementById("triage-view").hidden = !isTriage;
    const atlasSec = document.getElementById("atlas-stage-view");
    if (atlasSec) atlasSec.hidden = !isAtlas;
    document.getElementById("catalog-view").hidden = isTriage || isAtlas;
    document.getElementById("search-wrap").hidden = isTriage || isAtlas;
    document.querySelectorAll("#media-tabs [role=tab]").forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.filter === state.filter));
    });

    if (isTriage) {
      renderTriageDeck();
    } else if (isAtlas) {
      refreshEmbeddedAtlasStage(false);
    } else {
      renderGrid();
    }
  }

  function matchesFilter(item) {
    const mc = String(item.media_class || "").toLowerCase();
    if (state.filter === "pdf" && mc !== "pdf") return false;
    if (state.filter === "photo" && mc !== "photo") return false;
    if (state.filter === "html" && mc !== "html") return false;
    if (state.filter === "document" && !["document", "data", "code", "stub"].includes(mc)) return false;
    if (state.query) {
      const hay = [
        item.title,
        item.original_filename,
        item.organized_path,
        item.domain,
        item.sha256,
        item.media_class,
        ...(item.linked_entities || []),
        ...(item.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(state.query);
    }
    return true;
  }

  function renderGrid() {
    const grid = document.getElementById("catalog-grid");
    if (state.filter === "guide") {
      renderGuideAndContracts(grid);
      return;
    }
    if (state.filter === "entities") {
      const filtered = state.entities.filter(
        (e) => !state.query || `${e.title} ${e.entity_kind} ${e.domain} ${(e.tags || []).join(" ")}`.toLowerCase().includes(state.query)
      );
      grid.innerHTML = filtered.length
        ? filtered
            .map(
              (ent) => `
          <article class="glass-card file-card">
            <div class="card-top">
              <span class="tactile-badge ${ent.entity_kind === "manifest" ? "badge-magenta" : "badge-crimson"}">PARTITION U · ${escapeHtml(ent.entity_kind).toUpperCase()}</span>
              <span class="meta-chip">in-degree: ${ent.in_degree}</span>
            </div>
            <h3 class="card-title">${escapeHtml(ent.title)}</h3>
            <div class="chip-row">${(ent.tags || []).map((t) => `<span class="meta-chip">#${escapeHtml(t)}</span>`).join("")}</div>
            <div class="card-foot">
              <span>${escapeHtml(ent.rel_path)}</span>
              <a class="obsidian-link" href="${obsidianUri(ent.rel_path)}">Open in Obsidian ↗</a>
            </div>
          </article>`
            )
            .join("")
        : `<div class="glass-panel empty-state">No Partition U entities or Manifest yet. Organize files or click Finalize.</div>`;
      return;
    }

    const filtered = state.items.filter(matchesFilter);
    if (!filtered.length) {
      grid.innerHTML = `<div class="glass-panel empty-state">No organized files match this filter yet.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((item, idx) => {
        const mc = String(item.media_class || "file").toLowerCase();
        const fileSrc = item.organized_path
          ? `/api/file?path=${encodeURIComponent(item.organized_path)}`
          : item.sha256
            ? `/api/blob/${encodeURIComponent(item.sha256)}`
            : "";
        const previewHtml =
          mc === "photo" && fileSrc
            ? `<div class="card-preview"><img src="${fileSrc}" alt="${escapeHtml(item.title)}" loading="lazy" /></div>`
            : `<div class="card-preview"><span class="card-preview-icon">[ ${escapeHtml(mc.toUpperCase())} ]</span></div>`;
        const badgeClass = mc === "daily" ? "badge-amber" : "badge-cyan";
        const metaChips = [
          item.domain || "research",
          fmtBytes(item.size_bytes),
          `rag:${item.pipeline?.rag_status || "pending"}`,
        ];
        if (item.sensitivity) metaChips.push(`sens:${item.sensitivity}`);

        return `
        <article class="glass-card file-card" data-idx="${idx}" tabindex="0" role="button" aria-label="Inspect ${escapeHtml(item.title)}">
          ${previewHtml}
          <div class="card-top">
            <span class="tactile-badge ${badgeClass}">${escapeHtml(mc.toUpperCase())}</span>
            <span class="meta-chip">${escapeHtml((item.sha256 || "stub").slice(0, 10))}</span>
          </div>
          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          ${item.organized_path ? `<p class="card-excerpt" style="font-family:var(--vg-font-mono);font-size:0.74rem">${escapeHtml(item.organized_path)}</p>` : ""}
          <div class="chip-row">${(item.linked_entities || []).map((e) => `<span class="entity-chip">[[${escapeHtml(e)}]]</span>`).join("")}</div>
          <div class="chip-row">${metaChips.map((m) => `<span class="meta-chip">${escapeHtml(m)}</span>`).join("")}</div>
          <div class="card-foot">
            <span>${escapeHtml(item.source_note_rel_path || "")}</span>
            <a class="obsidian-link" href="${obsidianUri(item.source_note_rel_path || "")}" onclick="event.stopPropagation()">Obsidian ↗</a>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".file-card[data-idx]").forEach((card) => {
      card.addEventListener("click", () => {
        const item = filtered[Number(card.dataset.idx)];
        if (item) openInspector(item);
      });
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.click();
        }
      });
    });
  }

  function renderGuideAndContracts(grid) {
    const data = state.contractData;
    if (!data) {
      grid.innerHTML = `<div class="glass-panel empty-state">Loading built-in Guide, Boundary Contracts &amp; Future Features Plan...</div>`;
      return;
    }
    const checks = data.verification?.checks || [];
    const boundaries = Object.values(data.contract?.boundaries || {});
    const guideSections = Object.values(data.guide || {});
    const sessions = data.recent_sessions || [];
    const futurePlan = data.future_plan_markdown || "";

    const checkCards = checks
      .map(
        (c) => `
      <article class="glass-card file-card" style="cursor:default">
        <div class="card-top">
          <span class="tactile-badge ${c.passed ? "badge-mint" : "badge-crimson"}">${escapeHtml(c.boundary_id)} · ${c.passed ? "PASS" : "FAIL"}</span>
        </div>
        <h3 class="card-title">${escapeHtml(c.name)}</h3>
        <p class="card-excerpt" style="-webkit-line-clamp:unset">${escapeHtml(c.detail)}</p>
      </article>`
      )
      .join("");

    const guideCards = guideSections
      .map(
        (sec) => `
      <article class="glass-card file-card" style="cursor:default">
        <div class="card-top"><span class="tactile-badge badge-cyan">V3 PASSIVE MANUAL</span></div>
        <h3 class="card-title">${escapeHtml(sec.title)}</h3>
        <p class="card-excerpt" style="-webkit-line-clamp:unset">${escapeHtml(sec.summary)}</p>
        <pre class="guide-code">${escapeHtml((sec.commands || []).join("\n"))}</pre>
      </article>`
      )
      .join("");

    const boundaryCards = boundaries
      .map(
        (b) => `
      <article class="glass-card file-card" style="cursor:default">
        <div class="card-top"><span class="tactile-badge badge-purple">${escapeHtml(b.id || "CONTRACT")}</span></div>
        <h3 class="card-title">${escapeHtml(b.title || b.policy || "Boundary")}</h3>
        <pre class="guide-code">${escapeHtml(JSON.stringify(b, null, 2))}</pre>
      </article>`
      )
      .join("");

    const sessionRows = sessions.length
      ? sessions
          .map(
            (r) =>
              `<li><code>${escapeHtml(r.session_id)}</code> · <strong>${r.ready_to_detach ? "READY TO DETACH" : "NEEDS CHECK"}</strong> · hashed=${r.files_hashed}, pruned=${r.pruned_count}, ${r.duration_ms}ms</li>`
          )
          .join("")
      : "<li>No finalized sessions yet — click <strong>☀ Finalize &amp; Live Daily</strong> when ready to detach.</li>";

    const futureCard = futurePlan
      ? `
      <div class="glass-panel" style="grid-column:1 / -1;padding:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px">
          <span class="tactile-badge badge-magenta">STAGED FUTURE ROADMAP · TWO OPTIONAL FEATURES</span>
          <span class="meta-chip">docs/FUTURE_FEATURES_PLAN.md</span>
        </div>
        <pre class="guide-code" style="max-height:420px;overflow:auto;white-space:pre-wrap">${escapeHtml(futurePlan)}</pre>
      </div>`
      : "";

    grid.innerHTML = `
      <div class="glass-panel" style="grid-column:1 / -1;padding:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:8px">
          <h3 style="margin:0">Passive Archive Boundary Verification &amp; Finalized Sessions</h3>
          <a class="tactile-pill tab-pill" href="/cheatsheet" target="_blank" rel="noopener">Open Lifecycle Cheat Sheet ↗</a>
        </div>
        <ul style="margin:0;padding-left:20px;font-family:var(--vg-font-mono);font-size:0.8rem;color:var(--vg-text-secondary);line-height:1.7">${sessionRows}</ul>
      </div>
      ${futureCard}
      ${checkCards}
      ${guideCards}
      ${boundaryCards}
    `;
  }

  function openInspector(item) {
    const backdrop = document.getElementById("inspector-backdrop");
    document.getElementById("inspector-kind").textContent = `PARTITION V · ${String(item.media_class || "file").toUpperCase()}`;
    document.getElementById("inspector-title").textContent = item.title || item.original_filename;

    const fileUrl = item.organized_path
      ? `/api/file?path=${encodeURIComponent(item.organized_path)}`
      : item.sha256
        ? `/api/blob/${encodeURIComponent(item.sha256)}`
        : "";

    const parts = [];
    if (item.media_class === "photo" && fileUrl) {
      parts.push(`<img class="inspector-media" src="${fileUrl}" alt="${escapeHtml(item.title)}" />`);
    }
    const actions = [`<a class="tactile-pill pill-primary" href="${obsidianUri(item.source_note_rel_path || "")}">Open Stub in Obsidian ↗</a>`];
    if (fileUrl) {
      actions.push(`<a class="tactile-pill" href="${fileUrl}" target="_blank" rel="noopener">Open Organized File ↗</a>`);
    }
    parts.push(`<div class="drop-controls">${actions.join("")}</div>`);
    parts.push(`
      <dl class="inspector-kv">
        <dt>Organized Folder File</dt><dd>${escapeHtml(item.organized_path || "—")}</dd>
        <dt>Source Stub (V)</dt><dd>${escapeHtml(item.source_note_rel_path)}</dd>
        <dt>Original Archive Path</dt><dd>${escapeHtml(item.original_path || item.original_filename)}</dd>
        <dt>Domain / Sensitivity</dt><dd>${escapeHtml(item.domain || "research")} · ${escapeHtml(item.sensitivity || "internal")}</dd>
        <dt>MIME / Size</dt><dd>${escapeHtml(item.content_type)} · ${fmtBytes(item.size_bytes)}</dd>
        <dt>SHA-256</dt><dd>${escapeHtml(item.sha256 || "—")}</dd>
        <dt>Future SeaweedFS Hook</dt><dd>${escapeHtml(item.seaweedfs_bucket_key || "—")} (sync_allowed=${Boolean(item.seaweedfs_sync_allowed)})</dd>
        <dt>Future RAG Hook</dt><dd>${escapeHtml(JSON.stringify(item.pipeline || {}))}</dd>
        <dt>Partition U Links</dt><dd>${escapeHtml((item.linked_entities || []).join(", ") || "—")}</dd>
      </dl>
    `);
    document.getElementById("inspector-body").innerHTML = parts.join("");
    backdrop.hidden = false;
  }

  /* -------------------- Bind UI & Keyboard Events -------------------- */
  function bindEvents() {
    document.querySelectorAll("#media-tabs .tab-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#media-tabs .tab-pill").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.filter = btn.dataset.filter;
        renderCurrentView();
      });
    });

    document.getElementById("catalog-search").addEventListener("input", (e) => {
      state.query = e.target.value.trim().toLowerCase();
      renderGrid();
    });

    // Save Position (for zero-hover pickup later)
    async function saveCurrentPosition() {
      if (!state.attached) {
        setToast("Hover an archive first before saving a pickup position.");
        return;
      }
      const item = getActiveTriageItem();
      const snap = carousel ? carousel.getSnapshot() : null;
      const payload = {
        current_rel_path: item ? item.rel_path : "",
        window_offset: state.windowOffset + (snap ? snap.activeIndex : state.triageIndex),
        subdir_filter: (document.getElementById("stage-subdir-input")?.value || "").trim(),
        decision_defaults: { ...state.decision },
      };
      setToast("Saving pickup checkpoint for zero-hover resume later...");
      const res = await fetch("/api/archive/save-position", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Save position failed: ${data.error || res.statusText}`);
      } else {
        const cp = data.checkpoint;
        setToast(
          `SAVED POSITION: ${cp.archive_name} @ card #${cp.window_offset + 1}/${cp.pending_count} (${cp.current_rel_path || "start"}). Close anytime & pick up later via ▶ Pickup Saved or './vanguard resume' (no hover needed!).`
        );
      }
      await refreshAll();
    }

    document.getElementById("btn-save-position")?.addEventListener("click", saveCurrentPosition);

    // Zero-Hover Pickup Saved Position
    document.getElementById("btn-resume-pickup")?.addEventListener("click", async () => {
      setToast("Resuming saved position (no hover needed)...");
      const res = await fetch("/api/archive/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Pickup failed: ${data.error || res.statusText}`);
      } else {
        state.windowOffset = Math.max(0, Number(data.resume_offset || 0));
        state.triageIndex = 0;
        state.appliedInitialResume = true;
        if (data.subdir_filter) {
          const subInp = document.getElementById("stage-subdir-input");
          if (subInp) subInp.value = data.subdir_filter;
        }
        if (data.decision_defaults && typeof data.decision_defaults === "object") {
          state.decision = { ...state.decision, ...data.decision_defaults };
        }
        setToast(
          `PICKED UP: ${data.archive_name} @ card #${state.windowOffset + 1}/${data.pending_count} (${data.current_rel_path || "start"}) — no hover needed!`
        );
      }
      await refreshAll();
    });

    // Hover Archive Target Switcher
    document.getElementById("btn-hover-target").addEventListener("click", async () => {
      const targetPath = document.getElementById("target-archive-input").value.trim();
      if (!targetPath) {
        setToast("Enter a local archive directory path to hover over.");
        document.getElementById("target-archive-input").focus();
        return;
      }
      setToast(`Hovering Vanguard v3 over ${targetPath}...`);
      const res = await fetch("/api/archive/target", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_path: targetPath, auto_stage: false }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Hover blocked: ${data.error || res.statusText}`);
      } else {
        state.undoStack = [];
        state.windowOffset = 0;
        state.triageIndex = 0;
        setToast(`Hovering over ${data.target_root} (Obsidian 3D configs bootstrapped: ${data.bootstrapped_count}). Click ⚡ Stage Whole Open Dir!`);
      }
      await refreshAll();
    });

    // Stage Whole Open Directory (with optional subdir filter)
    document.getElementById("btn-stage-whole-dir").addEventListener("click", async () => {
      const subdir = (document.getElementById("stage-subdir-input")?.value || "").trim();
      setToast(subdir ? `Staging subdirectory '${subdir}' in-place...` : "Scanning and staging entire open directory in-place (zero file copies)...");
      const res = await fetch("/api/archive/stage-dir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subdir ? { subdir } : {}),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Stage error: ${data.error || res.statusText}`);
      } else {
        setToast(
          `Staged ${data.newly_staged} new / ${data.total_staged} total file(s) across ${data.folder_count} folder(s). Loading swipe deck...`
        );
      }
      await refreshAll();
    });

    // Finalize & Prime Live Daily
    document.getElementById("btn-finalize-archive").addEventListener("click", async () => {
      const prune = Boolean(document.getElementById("chk-prune-empty")?.checked);
      setToast("Finalizing archive: rebuilding Obsidian 3D Manifest, priming Live Daily, and verifying SHA-256 + bipartite boundaries...");
      const res = await fetch("/api/archive/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prune_empty: prune, auto_mediate: false }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Finalize error: ${data.error || res.statusText}`);
      } else {
        const r = data.receipt;
        setToast(
          `FINALIZED [${r.ready_to_detach ? "READY TO DETACH" : "CHECK AUDIT"}] · Manifest: ${r.manifest_path} · Live Daily: ${r.daily_note_path} · Pruned ${r.pruned_empty_dirs.length} empty dir(s).`
        );
      }
      await refreshAll();
    });

    // Verify Contracts
    document.getElementById("btn-run-verify").addEventListener("click", async () => {
      setToast("Verifying all 5 Vanguard contracts, flat Obsidian Properties, and SHA-256 hashes on 02_Files/...");
      const res = await fetch("/api/verify", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Verify error: ${data.error || res.statusText}`);
      } else {
        const v = data.verification;
        setToast(
          `Verify: ${v.passed ? "ALL 5 BOUNDARIES PASS" : "CHECK FAILURES"} | ${v.files_hashed} file(s) hashed | ${v.audit_errors} err, ${v.audit_warnings} warn.`
        );
      }
      await refreshAll();
    });

    // 4-Way Compass HUD touch/click buttons -> bind directly to Carousel FSM
    document.querySelectorAll(".compass-hud[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (carousel) carousel.commit(btn.dataset.dir);
      });
    });

    // Auto-Rotate toggle & Holding Queue release
    document.getElementById("btn-toggle-autorotate")?.addEventListener("click", () => {
      if (!carousel) return;
      const cur = carousel.getSnapshot().autoRotateEnabled;
      carousel.setAutoRotate(!cur);
    });
    document.getElementById("btn-release-holding")?.addEventListener("click", () => {
      if (!carousel) return;
      const released = carousel.releaseHoldingQueue();
      setToast(`Released ${released} item(s) from static HOLDING_QUEUE back into the active ring.`);
    });

    // Secondary Strip: Direct Quarantine PII, Undo, Inspect Toggle, Full Modal Quick Look
    document.getElementById("btn-direct-quarantine")?.addEventListener("click", () => executeSwipe("quarantine_sensitive"));
    document.getElementById("btn-swipe-undo").addEventListener("click", undoLastSwipe);
    document.getElementById("btn-card-quicklook")?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (carousel) carousel.toggleInspectLock("tap");
    });
    document.getElementById("btn-open-modal-ql")?.addEventListener("click", () => openCardQuickLook());

    document.getElementById("btn-restore-deferred").addEventListener("click", async () => {
      const res = await fetch("/api/triage/restore-deferred", { method: "POST" });
      const d = await res.json();
      setToast(`Restored ${d.restored_count || 0} deferred file(s) back into the Triage Deck.`);
      await refreshAll();
    });

    document.getElementById("btn-export-quarantine").addEventListener("click", async () => {
      const dest = document.getElementById("quarantine-dest-input").value.trim();
      if (!dest) {
        setToast("Enter a destination folder path first (e.g. ~/PrivateQuarantine). Files move uncompressed (no zip).");
        document.getElementById("quarantine-dest-input").focus();
        return;
      }
      setToast(`Moving quarantined folder uncompressed (no zip) to ${dest}...`);
      const res = await fetch("/api/triage/export-quarantine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: dest }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(`Quarantine export blocked: ${data.error || res.statusText}`);
      } else {
        setToast(
          `Moved ${data.moved_count} sensitive file(s) + ${data.receipts_moved} receipt(s) uncompressed (no zip) -> ${data.destination}`
        );
      }
      await refreshAll();
    });

    // Quick Presets
    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = state.presets[btn.dataset.preset];
        if (!preset) return;
        state.decision = { ...state.decision, ...preset };
        renderRadioSpectrum();
        refreshLiveMarkup();
      });
    });

    // Live markup updates when typing entities or notes
    ["triage-entities", "triage-notes"].forEach((id) => {
      let timer = null;
      document.getElementById(id).addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(refreshLiveMarkup, 180);
      });
    });

    document.getElementById("btn-copy-markup").addEventListener("click", async () => {
      if (!state.lastMarkup) return;
      await navigator.clipboard.writeText(state.lastMarkup).catch(() => {});
      setToast(`Copied flat Obsidian Markdown markup for ${state.lastTargetPath}.`);
    });

    document.getElementById("btn-download-markup").addEventListener("click", () => {
      if (!state.lastMarkup) return;
      const blob = new Blob([state.lastMarkup], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = (state.lastTargetPath.split("/").pop() || "triaged.md");
      a.click();
      URL.revokeObjectURL(a.href);
    });

    // Optional non-blocking keyboard parity bound to the exact same Carousel FSM
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("inspector-backdrop").hidden = true;
        closeAtlasRibbon(true);
        return;
      }
      if (state.filter !== "triage") return;
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key) || e.code === "Space") {
        e.preventDefault();
        if (carousel) carousel.onKeyDown(e.code === "Space" ? "Space" : e.key);
      } else if (e.key === "Delete") {
        e.preventDefault();
        if (carousel) carousel.commit("DOWN");
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrentPosition();
      } else if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        undoLastSwipe();
      }
    });

    // Inspector modal close
    const backdrop = document.getElementById("inspector-backdrop");
    document.getElementById("inspector-close").addEventListener("click", () => { backdrop.hidden = true; });
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) backdrop.hidden = true; });

    // Optical Atlas Ribbon Pop-Out + Live SVG Tether
    bindOpticalAtlasRibbon();
  }

  /* -------------------- Optical Atlas Ribbon & Live Bezier SVG Tether -------------------- */
  function clearAtlasTether() {
    const svg = document.getElementById("atlas-tether-layer");
    if (svg) svg.innerHTML = "";
  }

  function drawAtlasTether() {
    const svg = document.getElementById("atlas-tether-layer");
    const trigger = document.getElementById("btn-atlas-ribbon");
    const pop = document.getElementById("atlas-ribbon-pop");
    if (!svg || !trigger || !pop || pop.hidden) {
      clearAtlasTether();
      return;
    }
    const a = trigger.getBoundingClientRect();
    const b = pop.getBoundingClientRect();
    const x1 = a.left + a.width / 2;
    const y1 = a.bottom;
    const x2 = Math.max(b.left + 28, Math.min(b.right - 28, x1));
    const y2 = b.top + 2;
    if (Math.hypot(x2 - x1, y2 - y1) < 12) {
      clearAtlasTether();
      return;
    }
    const midY = y1 + (y2 - y1) * 0.55;
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    svg.innerHTML = `
      <defs>
        <linearGradient id="oa-tether-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--a, #22d3ee)" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="var(--b, #a478ff)" stop-opacity="0.96"/>
        </linearGradient>
      </defs>
      <path class="thread-halo" d="${d}" fill="none" stroke="url(#oa-tether-grad)"/>
      <path class="thread-line" d="${d}" fill="none" stroke="url(#oa-tether-grad)"/>
      <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4" fill="#8bf3ff"/>
      <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4" fill="#c4adff"/>
    `;
  }

  function closeAtlasRibbon(restoreFocus = false) {
    const pop = document.getElementById("atlas-ribbon-pop");
    const trigger = document.getElementById("btn-atlas-ribbon");
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    pop.classList.remove("is-open");
    if (trigger) {
      trigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) trigger.focus();
    }
    clearAtlasTether();
  }

  function openAtlasRibbon() {
    const pop = document.getElementById("atlas-ribbon-pop");
    const trigger = document.getElementById("btn-atlas-ribbon");
    if (!pop || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    const topPx = Math.min(window.innerHeight - 260, Math.max(72, Math.round(rect.bottom + 18)));
    pop.style.top = `${topPx}px`;
    pop.hidden = false;
    pop.classList.remove("is-open");
    void pop.offsetWidth;
    pop.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    requestAnimationFrame(drawAtlasTether);
  }

  function getAtlasOptions() {
    return {
      theme: document.getElementById("atlas-theme-select")?.value || "aurora",
      view: document.getElementById("atlas-view-select")?.value || "atlas",
      include_staged: Boolean(document.getElementById("atlas-include-staged")?.checked),
    };
  }

  function bindOpticalAtlasRibbon() {
    const trigger = document.getElementById("btn-atlas-ribbon");
    const pop = document.getElementById("atlas-ribbon-pop");
    const closeBtn = document.getElementById("btn-atlas-close");
    if (!trigger || !pop) return;

    // Live 5-theme switcher synced between top bar, pop-out ribbon, and embedded 3D globe
    document.getElementById("hud-theme-select")?.addEventListener("change", (e) => {
      applyOpticalAtlasTheme(e.target.value, true);
    });
    document.getElementById("atlas-theme-select")?.addEventListener("change", (e) => {
      applyOpticalAtlasTheme(e.target.value, true);
    });

    // Embedded 3D Optical Globe stage controls
    document.getElementById("btn-stage-refresh-atlas")?.addEventListener("click", () => {
      refreshEmbeddedAtlasStage(true);
      setToast("Refreshed embedded 3D Optical Atlas globe.");
    });
    document.getElementById("btn-stage-toggle-demo")?.addEventListener("click", () => {
      atlasStageDemoMode = !atlasStageDemoMode;
      refreshEmbeddedAtlasStage(true);
    });
    document.getElementById("btn-stage-open-full")?.addEventListener("click", () => {
      const url = buildAtlasPreviewUrl(atlasStageDemoMode || !state.attached);
      window.open(url, "_blank", "noopener");
    });
    document.getElementById("btn-stage-export-html")?.addEventListener("click", () => {
      document.getElementById("btn-atlas-download")?.click();
    });

    trigger.addEventListener("click", () => {
      if (pop.hidden) openAtlasRibbon();
      else closeAtlasRibbon(true);
    });
    if (closeBtn) closeBtn.addEventListener("click", () => closeAtlasRibbon(true));

    window.addEventListener("resize", drawAtlasTether);
    window.addEventListener("scroll", drawAtlasTether, { passive: true });
    document.addEventListener("click", (e) => {
      if (pop.hidden) return;
      if (!pop.contains(e.target) && !trigger.contains(e.target)) {
        closeAtlasRibbon(false);
      }
    });

    document.getElementById("btn-atlas-preview")?.addEventListener("click", () => {
      if (!state.attached) {
        setToast("Hover over an archive directory first to preview its 3D Optical Atlas.");
        return;
      }
      const opts = getAtlasOptions();
      const qs = new URLSearchParams({
        theme: opts.theme,
        view: opts.view,
        include_staged: opts.include_staged ? "1" : "0",
      });
      window.open(`/api/atlas/preview?${qs.toString()}`, "_blank", "noopener");
      setToast(`Opened live Optical Atlas preview (${opts.theme} · ${opts.view}).`);
    });

    document.getElementById("btn-atlas-download")?.addEventListener("click", async () => {
      if (!state.attached) {
        setToast("Hover over an archive directory first to export its Optical Atlas.");
        return;
      }
      const opts = getAtlasOptions();
      setToast("Compiling standalone zero-network Optical Atlas HTML...");
      try {
        const res = await fetch("/api/atlas/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...opts, download: true }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setToast(`Optical Atlas export failed: ${err.error || res.statusText}`);
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${state.vaultName || "vanguard"}-optical-atlas.html`;
        a.click();
        URL.revokeObjectURL(url);
        setToast(`Downloaded zero-network Optical Atlas (${Math.round(blob.size / 1024)} KB).`);
      } catch (err) {
        setToast(`Optical Atlas download failed: ${err}`);
      }
    });

    document.getElementById("btn-atlas-save")?.addEventListener("click", async () => {
      if (!state.attached) {
        setToast("Hover over an archive directory first to save its Optical Atlas.");
        return;
      }
      const opts = getAtlasOptions();
      setToast("Compiling Optical Atlas into _catalog/exports/...");
      try {
        const res = await fetch("/api/atlas/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...opts, download: false }),
        });
        const data = await res.json();
        if (!res.ok) {
          setToast(`Optical Atlas save failed: ${data.error || res.statusText}`);
          return;
        }
        setToast(`Saved zero-network Optical Atlas (${data.entries_count} nodes) -> ${data.output}`);
      } catch (err) {
        setToast(`Optical Atlas save failed: ${err}`);
      }
    });
  }

  /* -------------------- Boot -------------------- */
  initCausticShader();
  initGlassSheenTracking();
  initCarouselMachine();
  bindEvents();
  refreshAll().catch((err) => setToast(`Failed to connect to local Vanguard HUD: ${err}`));
})();
