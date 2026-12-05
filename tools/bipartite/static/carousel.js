/*
 * Timed 4-Way Rotating Triage Carousel — Deterministic FSM & Hook (`useTriageCarousel`)
 * Zero-CDN browser + CommonJS runtime mirroring `useTriageCarousel.ts` 1:1.
 *
 * States:
 *   1. INGEST_PREFETCH     (ring buffer + N+2 off-stage prefetch)
 *   2. ACTIVE_ROTATING     (requestAnimationFrame countdown, default 4000ms)
 *   3. INSPECT_LOCKED      (mouse hover + 400ms grace | touch tap <10px/<250ms toggle | touch hold >=250ms)
 *   4. VECTOR_DRAGGING     (touch-action: none, >18px axis lock, commit >80px OR >0.5px/ms)
 *   5. COMMIT_TRANSITION   (180ms vector exit, schema callback, rolling latency metrics)
 *   6. TIMEOUT_REQUEUE     (non-destructive DEFER, deferCount++, >=2 -> HOLDING_QUEUE)
 */

(function (globalScope) {
  "use strict";

  const DEFAULT_SCHEMA_BY_TYPE = {
    pdf: {
      UP: {
        direction: "UP",
        label: "Promote → SoT",
        inspectLabel: "Promote SoT + Research Hub",
        subAction: "promote_sot",
        tone: "cyan",
        disposition: "approve_ingest",
        decisionPatch: {
          partition_role: "v_source_stub",
          retention_policy: "seaweedfs_immutable",
          rag_policy: "rag_eligible",
          domain: "research",
        },
      },
      DOWN: {
        direction: "DOWN",
        label: "Drop → _trash/",
        inspectLabel: "Stage PDF for Manual Delete",
        subAction: "stage_trash",
        tone: "crimson",
        disposition: "stage_trash",
      },
      LEFT: {
        direction: "LEFT",
        label: "Defer / Snooze",
        inspectLabel: "Re-queue PDF (+1 Hop)",
        subAction: "defer_requeue",
        tone: "amber",
        disposition: "requeue_local",
      },
      RIGHT: {
        direction: "RIGHT",
        label: "Organize PDF",
        inspectLabel: "File → 02_Files/<Domain>/PDF",
        subAction: "commit_primary",
        tone: "mint",
        disposition: "approve_ingest",
      },
    },
    photo: {
      UP: {
        direction: "UP",
        label: "Promote → Canon",
        inspectLabel: "Promote Visual Canon (EXIF Stripped)",
        subAction: "promote_sot",
        tone: "cyan",
        disposition: "approve_ingest",
        decisionPatch: {
          domain: "creative_media",
          retention_policy: "seaweedfs_immutable",
          rag_policy: "metadata_only",
        },
      },
      DOWN: {
        direction: "DOWN",
        label: "Drop → _trash/",
        inspectLabel: "Stage Photo for Manual Delete",
        subAction: "stage_trash",
        tone: "crimson",
        disposition: "stage_trash",
      },
      LEFT: {
        direction: "LEFT",
        label: "Defer / Snooze",
        inspectLabel: "Re-queue Photo (+1 Hop)",
        subAction: "defer_requeue",
        tone: "amber",
        disposition: "requeue_local",
      },
      RIGHT: {
        direction: "RIGHT",
        label: "Organize Photo",
        inspectLabel: "File → 02_Files/Creative_Media/Photo",
        subAction: "commit_primary",
        tone: "mint",
        disposition: "approve_ingest",
        decisionPatch: { domain: "creative_media" },
      },
    },
    code: {
      UP: {
        direction: "UP",
        label: "Promote → Eng SoT",
        inspectLabel: "Promote Engineering Source of Truth",
        subAction: "promote_sot",
        tone: "cyan",
        disposition: "approve_ingest",
        decisionPatch: { domain: "engineering", rag_policy: "rag_eligible" },
      },
      DOWN: {
        direction: "DOWN",
        label: "Drop → _trash/",
        inspectLabel: "Stage Script for Manual Delete",
        subAction: "stage_trash",
        tone: "crimson",
        disposition: "stage_trash",
      },
      LEFT: {
        direction: "LEFT",
        label: "Defer / Snooze",
        inspectLabel: "Re-queue Code (+1 Hop)",
        subAction: "defer_requeue",
        tone: "amber",
        disposition: "requeue_local",
      },
      RIGHT: {
        direction: "RIGHT",
        label: "Organize Code",
        inspectLabel: "File → 02_Files/Engineering/Code",
        subAction: "commit_primary",
        tone: "mint",
        disposition: "approve_ingest",
        decisionPatch: { domain: "engineering" },
      },
    },
    sensitive: {
      UP: {
        direction: "UP",
        label: "Private Local-Only",
        inspectLabel: "Local Vault Only (No Sync / RAG Blocked)",
        subAction: "promote_private_local",
        tone: "purple",
        disposition: "approve_ingest",
        decisionPatch: {
          sensitivity: "private",
          retention_policy: "local_only_no_sync",
          rag_policy: "rag_blocked",
          domain: "personal",
        },
      },
      DOWN: {
        direction: "DOWN",
        label: "Drop → _trash/",
        inspectLabel: "Stage Sensitive File for Manual Delete",
        subAction: "stage_trash",
        tone: "crimson",
        disposition: "stage_trash",
      },
      LEFT: {
        direction: "LEFT",
        label: "Defer / Snooze",
        inspectLabel: "Snooze Sensitive Review (+1 Hop)",
        subAction: "defer_requeue",
        tone: "amber",
        disposition: "requeue_local",
      },
      RIGHT: {
        direction: "RIGHT",
        label: "Quarantine PII",
        inspectLabel: "Isolate → _quarantine/ (Redacted Receipt)",
        subAction: "quarantine_sensitive",
        tone: "crimson",
        disposition: "quarantine_sensitive",
        decisionPatch: {
          sensitivity: "strictly_confidential",
          rag_policy: "rag_blocked",
          retention_policy: "purge_candidate",
        },
      },
    },
    default: {
      UP: {
        direction: "UP",
        label: "Promote → SoT",
        inspectLabel: "Promote to Canonical Source of Truth",
        subAction: "promote_sot",
        tone: "cyan",
        disposition: "approve_ingest",
        decisionPatch: {
          partition_role: "v_source_stub",
          retention_policy: "seaweedfs_immutable",
        },
      },
      DOWN: {
        direction: "DOWN",
        label: "Drop → _trash/",
        inspectLabel: "Stage in _trash/ for Manual Delete",
        subAction: "stage_trash",
        tone: "crimson",
        disposition: "stage_trash",
      },
      LEFT: {
        direction: "LEFT",
        label: "Defer / Snooze",
        inspectLabel: "Snooze & Re-queue (+1 Hop)",
        subAction: "defer_requeue",
        tone: "amber",
        disposition: "requeue_local",
      },
      RIGHT: {
        direction: "RIGHT",
        label: "Commit / Organize",
        inspectLabel: "File into 02_Files/<Domain>/<Media>/",
        subAction: "commit_primary",
        tone: "mint",
        disposition: "approve_ingest",
      },
    },
  };

  function resolveItemSchema(item) {
    if (!item) return DEFAULT_SCHEMA_BY_TYPE.default;
    if (Array.isArray(item.sensitivity_hints) && item.sensitivity_hints.length > 0) {
      return DEFAULT_SCHEMA_BY_TYPE.sensitive;
    }
    const key = String(item.type || item.media_class || "default").toLowerCase();
    return DEFAULT_SCHEMA_BY_TYPE[key] || DEFAULT_SCHEMA_BY_TYPE.default;
  }

  function nowMs() {
    return typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();
  }

  function emptyDrag() {
    return {
      active: false,
      pointerId: null,
      pointerType: "",
      startX: 0,
      startY: 0,
      startTime: 0,
      dx: 0,
      dy: 0,
      distance: 0,
      velocityPxPerMs: 0,
      lockedAxis: null,
      wouldCommit: false,
      wasInspectLocked: false,
      tempHoldLock: false,
    };
  }

  class TriageCarouselMachine {
    constructor(config = {}) {
      this.cfg = {
        durationMs: config.durationMs ?? 4000,
        hoverGraceMs: config.hoverGraceMs ?? 400,
        tapMaxMovePx: config.tapMaxMovePx ?? 10,
        tapMaxDurationMs: config.tapMaxDurationMs ?? 250,
        axisLockThresholdPx: config.axisLockThresholdPx ?? 18,
        commitDistancePx: config.commitDistancePx ?? 80,
        commitVelocityPxPerMs: config.commitVelocityPxPerMs ?? 0.5,
        commitTransitionMs: config.commitTransitionMs ?? 180,
        maxDeferHops: config.maxDeferHops ?? 2,
        prefetchCount: config.prefetchCount ?? 2,
      };
      this.resolveSchemaFn = config.resolveSchema || resolveItemSchema;
      this.onCommit = config.onCommit;
      this.onTimeoutRequeue = config.onTimeoutRequeue;
      this.onPrefetch = config.onPrefetch;
      this.listeners = new Set();
      if (config.onChange) this.listeners.add(config.onChange);

      this.state = "INGEST_PREFETCH";
      this.ringBuffer = [];
      this.activeIndex = 0;
      this.holdingQueue = [];
      this.remainingMs = this.cfg.durationMs;
      this.autoRotateEnabled = config.autoRotateEnabled ?? true;
      this.inspectSource = "none";
      this.drag = emptyDrag();
      this.exitDirection = null;
      this.metrics = {
        commits: 0,
        timeouts: 0,
        routedToHolding: 0,
        lastCommitLatencyMs: 0,
        rollingLatencyMs: 0,
        latencySamples: [],
      };

      this.rafId = null;
      this.lastTickTs = 0;
      this.hoverGraceTimer = null;
      this.holdTimer = null;
      this.commitTimer = null;
    }

    subscribe(listener) {
      this.listeners.add(listener);
      listener(this.getSnapshot());
      return () => this.listeners.delete(listener);
    }

    getSnapshot() {
      const len = this.ringBuffer.length;
      const activeItem = len > 0 ? this.ringBuffer[this.activeIndex % len] : null;
      const prefetchItems = [];
      if (len > 1) {
        const count = Math.min(this.cfg.prefetchCount, len - 1);
        for (let i = 1; i <= count; i++) {
          prefetchItems.push(this.ringBuffer[(this.activeIndex + i) % len]);
        }
      }
      return {
        state: this.state,
        ringBuffer: this.ringBuffer.slice(),
        activeIndex: this.activeIndex,
        activeItem,
        prefetchItems,
        holdingQueue: this.holdingQueue.slice(),
        activeSchema: this.resolveSchemaFn(activeItem),
        remainingMs: Math.max(0, Math.round(this.remainingMs)),
        durationMs: this.cfg.durationMs,
        progress: Math.max(0, Math.min(1, this.remainingMs / this.cfg.durationMs)),
        autoRotateEnabled: this.autoRotateEnabled,
        inspectSource: this.inspectSource,
        drag: { ...this.drag },
        exitDirection: this.exitDirection,
        metrics: { ...this.metrics, latencySamples: this.metrics.latencySamples.slice() },
      };
    }

    emit() {
      const snap = this.getSnapshot();
      for (const fn of this.listeners) fn(snap);
    }

    ingest(items, preserveActiveId) {
      this.stopRaf();
      this.state = "INGEST_PREFETCH";

      const priorDefer = new Map();
      for (const old of [...this.ringBuffer, ...this.holdingQueue]) {
        priorDefer.set(old.id, old.deferCount || 0);
      }
      const heldIds = new Set(this.holdingQueue.map((h) => h.id));

      this.ringBuffer = (items || [])
        .map((it) => ({
          ...it,
          id: it.id || it.rel_path || it.filename,
          type: it.type || it.media_class || "file",
        }))
        .filter((it) => !heldIds.has(it.id))
        .map((it) => ({ ...it, deferCount: it.deferCount ?? priorDefer.get(it.id) ?? 0 }));

      if (preserveActiveId) {
        const idx = this.ringBuffer.findIndex((it) => it.id === preserveActiveId);
        this.activeIndex = idx >= 0 ? idx : 0;
      } else {
        this.activeIndex = this.ringBuffer.length > 0 ? Math.min(this.activeIndex, this.ringBuffer.length - 1) : 0;
      }

      this.remainingMs = this.cfg.durationMs;
      this.exitDirection = null;
      this.drag = emptyDrag();
      this.notifyPrefetch();

      if (this.ringBuffer.length > 0) {
        if (this.inspectSource !== "none") {
          this.state = "INSPECT_LOCKED";
        } else {
          this.state = "ACTIVE_ROTATING";
          this.startRaf();
        }
      }
      this.emit();
    }

    notifyPrefetch() {
      if (!this.onPrefetch || this.ringBuffer.length === 0) return;
      const snap = this.getSnapshot();
      const batch = snap.activeItem ? [snap.activeItem, ...snap.prefetchItems] : snap.prefetchItems;
      this.onPrefetch(batch);
    }

    setAutoRotate(enabled) {
      this.autoRotateEnabled = Boolean(enabled);
      if (this.autoRotateEnabled && this.state === "ACTIVE_ROTATING" && this.ringBuffer.length > 0) {
        this.startRaf();
      } else {
        this.stopRaf();
      }
      this.emit();
    }

    releaseHoldingQueue() {
      if (this.holdingQueue.length === 0) return 0;
      const released = this.holdingQueue.map((item) => ({ ...item, deferCount: 0 }));
      this.holdingQueue = [];
      this.ringBuffer.push(...released);
      if (this.state === "INGEST_PREFETCH" && this.ringBuffer.length > 0) {
        this.state = "ACTIVE_ROTATING";
        this.remainingMs = this.cfg.durationMs;
        this.startRaf();
      }
      this.notifyPrefetch();
      this.emit();
      return released.length;
    }

    engageInspectLock(source) {
      if (this.ringBuffer.length === 0 || this.state === "COMMIT_TRANSITION") return;
      if (this.hoverGraceTimer) {
        clearTimeout(this.hoverGraceTimer);
        this.hoverGraceTimer = null;
      }
      this.inspectSource = source;
      this.state = "INSPECT_LOCKED";
      this.stopRaf();
      this.emit();
    }

    releaseInspectLock(immediate = true) {
      if (this.hoverGraceTimer) {
        clearTimeout(this.hoverGraceTimer);
        this.hoverGraceTimer = null;
      }
      if (!immediate) {
        this.hoverGraceTimer = setTimeout(() => {
          this.hoverGraceTimer = null;
          if (this.state === "INSPECT_LOCKED" && this.inspectSource === "hover") {
            this.inspectSource = "none";
            this.state = this.ringBuffer.length > 0 ? "ACTIVE_ROTATING" : "INGEST_PREFETCH";
            if (this.state === "ACTIVE_ROTATING") this.startRaf();
            this.emit();
          }
        }, this.cfg.hoverGraceMs);
        return;
      }
      this.inspectSource = "none";
      if (this.state === "INSPECT_LOCKED") {
        this.state = this.ringBuffer.length > 0 ? "ACTIVE_ROTATING" : "INGEST_PREFETCH";
        if (this.state === "ACTIVE_ROTATING") this.startRaf();
        this.emit();
      }
    }

    toggleInspectLock(source = "tap") {
      if (this.state === "INSPECT_LOCKED") {
        this.releaseInspectLock(true);
      } else {
        this.engageInspectLock(source);
      }
    }

    handlePointerEnter(pointerType) {
      if (pointerType === "mouse" || pointerType === "pen") {
        if (this.state === "ACTIVE_ROTATING" || this.state === "INSPECT_LOCKED") {
          this.engageInspectLock("hover");
        }
      }
    }

    handlePointerLeave(pointerType) {
      if (pointerType === "mouse" || pointerType === "pen") {
        if (this.state === "INSPECT_LOCKED" && this.inspectSource === "hover") {
          this.releaseInspectLock(false);
        }
      }
    }

    handlePointerDown(ev) {
      if (this.ringBuffer.length === 0 || this.state === "COMMIT_TRANSITION") return;
      const now = ev.now ?? nowMs();
      this.clearHoldTimer();

      const wasLocked = this.state === "INSPECT_LOCKED";
      this.drag = {
        active: true,
        pointerId: ev.pointerId,
        pointerType: ev.pointerType || "touch",
        startX: ev.clientX,
        startY: ev.clientY,
        startTime: now,
        dx: 0,
        dy: 0,
        distance: 0,
        velocityPxPerMs: 0,
        lockedAxis: null,
        wouldCommit: false,
        wasInspectLocked: wasLocked,
        tempHoldLock: false,
      };

      if (this.drag.pointerType === "touch" && !wasLocked) {
        this.holdTimer = setTimeout(() => {
          if (this.drag.active && this.drag.distance < this.cfg.tapMaxMovePx && this.state !== "VECTOR_DRAGGING") {
            this.drag.tempHoldLock = true;
            this.engageInspectLock("hold");
          }
        }, this.cfg.tapMaxDurationMs);
      }
    }

    handlePointerMove(ev) {
      if (!this.drag.active || this.drag.pointerId !== ev.pointerId) return;
      const now = ev.now ?? nowMs();
      const dx = ev.clientX - this.drag.startX;
      const dy = ev.clientY - this.drag.startY;
      const distance = Math.hypot(dx, dy);
      const dt = Math.max(1, now - this.drag.startTime);
      const velocity = distance / dt;

      this.drag.dx = dx;
      this.drag.dy = dy;
      this.drag.distance = distance;
      this.drag.velocityPxPerMs = velocity;

      if (distance >= this.cfg.tapMaxMovePx) {
        this.clearHoldTimer();
      }

      if (distance > this.cfg.axisLockThresholdPx) {
        if (!this.drag.lockedAxis) {
          this.drag.lockedAxis =
            Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "RIGHT" : "LEFT") : dy >= 0 ? "DOWN" : "UP";
        }
        this.state = "VECTOR_DRAGGING";
        this.stopRaf();
        const axisDisp =
          this.drag.lockedAxis === "LEFT" || this.drag.lockedAxis === "RIGHT" ? Math.abs(dx) : Math.abs(dy);
        this.drag.wouldCommit = axisDisp > this.cfg.commitDistancePx || velocity > this.cfg.commitVelocityPxPerMs;
        this.emit();
      }
    }

    handlePointerUp(ev) {
      if (!this.drag.active || this.drag.pointerId !== ev.pointerId) return;
      const now = ev.now ?? nowMs();
      this.clearHoldTimer();

      const dx = ev.clientX - this.drag.startX;
      const dy = ev.clientY - this.drag.startY;
      const distance = Math.hypot(dx, dy);
      const duration = Math.max(1, now - this.drag.startTime);
      const velocity = distance / duration;

      const { pointerType, lockedAxis, wasInspectLocked, tempHoldLock } = this.drag;
      this.drag = emptyDrag();

      if (this.state === "VECTOR_DRAGGING" && lockedAxis) {
        const axisDisp = lockedAxis === "LEFT" || lockedAxis === "RIGHT" ? Math.abs(dx) : Math.abs(dy);
        if (axisDisp > this.cfg.commitDistancePx || velocity > this.cfg.commitVelocityPxPerMs) {
          this.commit(lockedAxis, now);
          return;
        }
        if (wasInspectLocked && !tempHoldLock) {
          this.state = "INSPECT_LOCKED";
        } else {
          this.inspectSource = "none";
          this.state = "ACTIVE_ROTATING";
          this.startRaf();
        }
        this.emit();
        return;
      }

      if (pointerType === "touch" && distance < this.cfg.tapMaxMovePx && duration < this.cfg.tapMaxDurationMs) {
        this.toggleInspectLock("tap");
        return;
      }

      if (tempHoldLock) {
        this.releaseInspectLock(true);
        return;
      }

      this.emit();
    }

    handlePointerCancel(pointerId) {
      if (!this.drag.active || this.drag.pointerId !== pointerId) return;
      this.clearHoldTimer();
      const restoreLock = this.drag.wasInspectLocked && !this.drag.tempHoldLock;
      this.drag = emptyDrag();
      if (restoreLock) {
        this.state = "INSPECT_LOCKED";
      } else {
        this.inspectSource = "none";
        this.state = this.ringBuffer.length > 0 ? "ACTIVE_ROTATING" : "INGEST_PREFETCH";
        if (this.state === "ACTIVE_ROTATING") this.startRaf();
      }
      this.emit();
    }

    handleKeyDown(key) {
      if (this.ringBuffer.length === 0) return false;
      if (key === "ArrowUp") { this.commit("UP"); return true; }
      if (key === "ArrowDown") { this.commit("DOWN"); return true; }
      if (key === "ArrowLeft") { this.commit("LEFT"); return true; }
      if (key === "ArrowRight") { this.commit("RIGHT"); return true; }
      if (key === " " || key === "Space") { this.toggleInspectLock("keyboard"); return true; }
      return false;
    }

    commit(direction, startedAt) {
      if (this.ringBuffer.length === 0 || this.state === "COMMIT_TRANSITION") return;
      const t0 = startedAt ?? nowMs();
      this.stopRaf();
      this.clearHoldTimer();

      const idx = this.activeIndex % this.ringBuffer.length;
      const item = this.ringBuffer[idx];
      const spec = this.resolveSchemaFn(item)[direction];

      this.state = "COMMIT_TRANSITION";
      this.exitDirection = direction;
      this.inspectSource = "none";
      this.emit();

      const finishAdvance = () => {
        if (spec.disposition === "requeue_local") {
          this.applyDeferWithHysteresis(idx, false);
        } else {
          this.ringBuffer.splice(idx, 1);
          this.activeIndex = this.ringBuffer.length > 0 ? idx % this.ringBuffer.length : 0;
        }

        const latency = Math.max(0, Math.round(nowMs() - t0));
        this.metrics.commits += 1;
        this.metrics.lastCommitLatencyMs = latency;
        this.metrics.latencySamples.push(latency);
        if (this.metrics.latencySamples.length > 20) this.metrics.latencySamples.shift();
        this.metrics.rollingLatencyMs = Math.round(
          this.metrics.latencySamples.reduce((a, b) => a + b, 0) / this.metrics.latencySamples.length
        );

        this.exitDirection = null;
        this.remainingMs = this.cfg.durationMs;
        this.state = this.ringBuffer.length > 0 ? "ACTIVE_ROTATING" : "INGEST_PREFETCH";
        this.notifyPrefetch();
        if (this.state === "ACTIVE_ROTATING") this.startRaf();
        this.emit();
      };

      const callbackPromise = Promise.resolve().then(() => (this.onCommit ? this.onCommit(item, direction, spec) : undefined));
      const animPromise = new Promise((resolve) => {
        this.commitTimer = setTimeout(() => {
          this.commitTimer = null;
          resolve();
        }, this.cfg.commitTransitionMs);
      });

      Promise.all([callbackPromise, animPromise]).then(finishAdvance, finishAdvance);
    }

    triggerTimeout() {
      if (this.ringBuffer.length === 0 || this.state !== "ACTIVE_ROTATING") return;
      this.stopRaf();
      this.state = "TIMEOUT_REQUEUE";
      this.metrics.timeouts += 1;
      this.emit();

      const idx = this.activeIndex % this.ringBuffer.length;
      this.applyDeferWithHysteresis(idx, true);

      this.remainingMs = this.cfg.durationMs;
      this.state = this.ringBuffer.length > 0 ? "ACTIVE_ROTATING" : "INGEST_PREFETCH";
      this.notifyPrefetch();
      if (this.state === "ACTIVE_ROTATING") this.startRaf();
      this.emit();
    }

    applyDeferWithHysteresis(idx, fromTimeout) {
      const item = this.ringBuffer[idx];
      if (!item) return;
      const nextCount = (item.deferCount || 0) + 1;
      const updated = { ...item, deferCount: nextCount };

      if (nextCount >= this.cfg.maxDeferHops) {
        this.ringBuffer.splice(idx, 1);
        this.holdingQueue.push(updated);
        this.metrics.routedToHolding += 1;
        this.activeIndex = this.ringBuffer.length > 0 ? idx % this.ringBuffer.length : 0;
        if (fromTimeout && this.onTimeoutRequeue) this.onTimeoutRequeue(updated, true);
      } else {
        this.ringBuffer.splice(idx, 1);
        this.ringBuffer.push(updated);
        this.activeIndex = this.ringBuffer.length > 0 ? idx % this.ringBuffer.length : 0;
        if (fromTimeout && this.onTimeoutRequeue) this.onTimeoutRequeue(updated, false);
      }
    }

    tick(deltaMs) {
      if (this.state !== "ACTIVE_ROTATING" || !this.autoRotateEnabled || this.ringBuffer.length === 0) return;
      this.remainingMs -= Math.max(0, deltaMs);
      if (this.remainingMs <= 0) {
        this.remainingMs = 0;
        this.triggerTimeout();
        return;
      }
      this.emit();
    }

    startRaf() {
      if (!this.autoRotateEnabled || this.rafId !== null || typeof requestAnimationFrame !== "function") return;
      this.lastTickTs = nowMs();
      const step = (now) => {
        if (this.state !== "ACTIVE_ROTATING" || !this.autoRotateEnabled) {
          this.rafId = null;
          return;
        }
        const delta = now - this.lastTickTs;
        this.lastTickTs = now;
        this.tick(delta);
        if (this.state === "ACTIVE_ROTATING" && this.autoRotateEnabled) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(step);
    }

    stopRaf() {
      if (this.rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = null;
    }

    clearHoldTimer() {
      if (this.holdTimer) {
        clearTimeout(this.holdTimer);
        this.holdTimer = null;
      }
    }

    destroy() {
      this.stopRaf();
      this.clearHoldTimer();
      if (this.hoverGraceTimer) clearTimeout(this.hoverGraceTimer);
      if (this.commitTimer) clearTimeout(this.commitTimer);
      this.listeners.clear();
    }
  }

  function useTriageCarousel(config = {}) {
    const machine = new TriageCarouselMachine(config);
    return {
      machine,
      getSnapshot: () => machine.getSnapshot(),
      subscribe: (fn) => machine.subscribe(fn),
      ingest: (items, preserveActiveId) => machine.ingest(items, preserveActiveId),
      commit: (dir) => machine.commit(dir),
      toggleInspectLock: (src) => machine.toggleInspectLock(src),
      setAutoRotate: (enabled) => machine.setAutoRotate(enabled),
      releaseHoldingQueue: () => machine.releaseHoldingQueue(),
      pointerHandlers: {
        onPointerEnter: (e) => machine.handlePointerEnter(e.pointerType),
        onPointerLeave: (e) => machine.handlePointerLeave(e.pointerType),
        onPointerDown: (e) => machine.handlePointerDown(e),
        onPointerMove: (e) => machine.handlePointerMove(e),
        onPointerUp: (e) => machine.handlePointerUp(e),
        onPointerCancel: (e) => machine.handlePointerCancel(e.pointerId),
      },
      onKeyDown: (key) => machine.handleKeyDown(key),
      destroy: () => machine.destroy(),
    };
  }

  const api = {
    TriageCarouselMachine,
    useTriageCarousel,
    resolveItemSchema,
    DEFAULT_SCHEMA_BY_TYPE,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (globalScope) {
    globalScope.VanguardCarousel = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
