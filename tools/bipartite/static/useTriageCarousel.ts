/**
 * Timed 4-Way Rotating Triage Carousel — Pure TypeScript Deterministic FSM & Hook (`useTriageCarousel`)
 *
 * Zero-dependency, touch-first state machine operating natively on unified Pointer Events
 * (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) with optional non-blocking keyboard parity.
 */

export type CarouselState =
  | "INGEST_PREFETCH"
  | "ACTIVE_ROTATING"
  | "INSPECT_LOCKED"
  | "VECTOR_DRAGGING"
  | "COMMIT_TRANSITION"
  | "TIMEOUT_REQUEUE";

export type CardinalDirection = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface TriageCarouselItem {
  id: string;
  rel_path: string;
  filename: string;
  title: string;
  type: string; // e.g. pdf, photo, html, code, document, data, audio, video, archive, sensitive, file
  media_class?: string;
  sensitivity_hints?: string[];
  deferCount?: number;
  [key: string]: unknown;
}

export interface DirectionActionSpec {
  direction: CardinalDirection;
  label: string;
  inspectLabel: string; // Morphed granular sub-action shown in INSPECT_LOCKED
  subAction: string;
  tone: "mint" | "cyan" | "amber" | "crimson" | "purple";
  disposition: "approve_ingest" | "stage_trash" | "defer_hold" | "quarantine_sensitive" | "requeue_local";
  decisionPatch?: Record<string, string>;
}

export type SchemaActionMap = Record<CardinalDirection, DirectionActionSpec>;

export interface CarouselMetrics {
  commits: number;
  timeouts: number;
  routedToHolding: number;
  lastCommitLatencyMs: number;
  rollingLatencyMs: number;
  latencySamples: number[];
}

export interface DragVectorState {
  active: boolean;
  pointerId: number | null;
  pointerType: string;
  startX: number;
  startY: number;
  startTime: number;
  dx: number;
  dy: number;
  distance: number;
  velocityPxPerMs: number;
  lockedAxis: CardinalDirection | null;
  wouldCommit: boolean;
  wasInspectLocked: boolean;
  tempHoldLock: boolean;
}

export interface CarouselSnapshot<T extends TriageCarouselItem = TriageCarouselItem> {
  state: CarouselState;
  ringBuffer: T[];
  activeIndex: number;
  activeItem: T | null;
  prefetchItems: T[]; // [N+1, N+2]
  holdingQueue: T[];
  activeSchema: SchemaActionMap;
  remainingMs: number;
  durationMs: number;
  progress: number; // 0..1
  autoRotateEnabled: boolean;
  inspectSource: "none" | "hover" | "tap" | "hold" | "keyboard";
  drag: DragVectorState;
  exitDirection: CardinalDirection | null;
  metrics: CarouselMetrics;
}

export interface TriageCarouselConfig<T extends TriageCarouselItem = TriageCarouselItem> {
  durationMs?: number; // default: 4000ms
  hoverGraceMs?: number; // default: 400ms
  tapMaxMovePx?: number; // default: 10px
  tapMaxDurationMs?: number; // default: 250ms
  axisLockThresholdPx?: number; // default: 18px
  commitDistancePx?: number; // default: 80px
  commitVelocityPxPerMs?: number; // default: 0.5px/ms
  commitTransitionMs?: number; // default: 180ms
  maxDeferHops?: number; // default: 2 -> HOLDING_QUEUE
  prefetchCount?: number; // default: 2 (N+2)
  autoRotateEnabled?: boolean;
  resolveSchema?: (item: T | null) => SchemaActionMap;
  onCommit?: (item: T, direction: CardinalDirection, spec: DirectionActionSpec) => Promise<void> | void;
  onTimeoutRequeue?: (item: T, movedToHolding: boolean) => void;
  onPrefetch?: (items: T[]) => void;
  onChange?: (snapshot: CarouselSnapshot<T>) => void;
}

export const DEFAULT_SCHEMA_BY_TYPE: Record<string, SchemaActionMap> = {
  pdf: {
    UP: {
      direction: "UP",
      label: "Promote → SoT",
      inspectLabel: "Promote SoT + Research Hub",
      subAction: "promote_sot",
      tone: "cyan",
      disposition: "approve_ingest",
      decisionPatch: { partition_role: "v_source_stub", retention_policy: "seaweedfs_immutable", rag_policy: "rag_eligible", domain: "research" },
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
      decisionPatch: { domain: "creative_media", retention_policy: "seaweedfs_immutable", rag_policy: "metadata_only" },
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
      decisionPatch: { sensitivity: "private", retention_policy: "local_only_no_sync", rag_policy: "rag_blocked", domain: "personal" },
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
      decisionPatch: { sensitivity: "strictly_confidential", rag_policy: "rag_blocked", retention_policy: "purge_candidate" },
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
      decisionPatch: { partition_role: "v_source_stub", retention_policy: "seaweedfs_immutable" },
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

export function resolveItemSchema<T extends TriageCarouselItem>(item: T | null): SchemaActionMap {
  if (!item) return DEFAULT_SCHEMA_BY_TYPE.default;
  if (Array.isArray(item.sensitivity_hints) && item.sensitivity_hints.length > 0) {
    return DEFAULT_SCHEMA_BY_TYPE.sensitive;
  }
  const key = String(item.type || item.media_class || "default").toLowerCase();
  return DEFAULT_SCHEMA_BY_TYPE[key] || DEFAULT_SCHEMA_BY_TYPE.default;
}

function emptyDrag(): DragVectorState {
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

export class TriageCarouselMachine<T extends TriageCarouselItem = TriageCarouselItem> {
  private readonly cfg: Required<
    Pick<
      TriageCarouselConfig<T>,
      | "durationMs"
      | "hoverGraceMs"
      | "tapMaxMovePx"
      | "tapMaxDurationMs"
      | "axisLockThresholdPx"
      | "commitDistancePx"
      | "commitVelocityPxPerMs"
      | "commitTransitionMs"
      | "maxDeferHops"
      | "prefetchCount"
    >
  >;
  private readonly resolveSchemaFn: (item: T | null) => SchemaActionMap;
  private readonly onCommit?: TriageCarouselConfig<T>["onCommit"];
  private readonly onTimeoutRequeue?: TriageCarouselConfig<T>["onTimeoutRequeue"];
  private readonly onPrefetch?: TriageCarouselConfig<T>["onPrefetch"];
  private readonly listeners = new Set<(snap: CarouselSnapshot<T>) => void>();

  private state: CarouselState = "INGEST_PREFETCH";
  private ringBuffer: T[] = [];
  private activeIndex = 0;
  private holdingQueue: T[] = [];
  private remainingMs: number;
  private autoRotateEnabled: boolean;
  private inspectSource: CarouselSnapshot<T>["inspectSource"] = "none";
  private drag: DragVectorState = emptyDrag();
  private exitDirection: CardinalDirection | null = null;
  private metrics: CarouselMetrics = {
    commits: 0,
    timeouts: 0,
    routedToHolding: 0,
    lastCommitLatencyMs: 0,
    rollingLatencyMs: 0,
    latencySamples: [],
  };

  private rafId: number | null = null;
  private lastTickTs = 0;
  private hoverGraceTimer: ReturnType<typeof setTimeout> | null = null;
  private holdTimer: ReturnType<typeof setTimeout> | null = null;
  private commitTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(config: TriageCarouselConfig<T> = {}) {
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
    this.remainingMs = this.cfg.durationMs;
    this.autoRotateEnabled = config.autoRotateEnabled ?? true;
    this.resolveSchemaFn = config.resolveSchema ?? resolveItemSchema;
    this.onCommit = config.onCommit;
    this.onTimeoutRequeue = config.onTimeoutRequeue;
    this.onPrefetch = config.onPrefetch;
    if (config.onChange) this.listeners.add(config.onChange);
  }

  subscribe(listener: (snap: CarouselSnapshot<T>) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  getSnapshot(): CarouselSnapshot<T> {
    const activeItem = this.ringBuffer.length > 0 ? this.ringBuffer[this.activeIndex % this.ringBuffer.length] : null;
    const prefetchItems: T[] = [];
    if (this.ringBuffer.length > 1) {
      const count = Math.min(this.cfg.prefetchCount, this.ringBuffer.length - 1);
      for (let i = 1; i <= count; i++) {
        prefetchItems.push(this.ringBuffer[(this.activeIndex + i) % this.ringBuffer.length]);
      }
    }
    return {
      state: this.state,
      ringBuffer: [...this.ringBuffer],
      activeIndex: this.activeIndex,
      activeItem,
      prefetchItems,
      holdingQueue: [...this.holdingQueue],
      activeSchema: this.resolveSchemaFn(activeItem),
      remainingMs: Math.max(0, Math.round(this.remainingMs)),
      durationMs: this.cfg.durationMs,
      progress: Math.max(0, Math.min(1, this.remainingMs / this.cfg.durationMs)),
      autoRotateEnabled: this.autoRotateEnabled,
      inspectSource: this.inspectSource,
      drag: { ...this.drag },
      exitDirection: this.exitDirection,
      metrics: { ...this.metrics, latencySamples: [...this.metrics.latencySamples] },
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) fn(snap);
  }

  /** State 1: INGEST_PREFETCH -> load ring buffer & prefetch N+2 cards */
  ingest(items: T[], preserveActiveId?: string): void {
    this.stopRaf();
    this.state = "INGEST_PREFETCH";

    // Preserve deferCount across refreshes by item id
    const priorDefer = new Map<string, number>();
    for (const old of [...this.ringBuffer, ...this.holdingQueue]) {
      priorDefer.set(old.id, old.deferCount ?? 0);
    }
    const heldIds = new Set(this.holdingQueue.map((h) => h.id));

    this.ringBuffer = items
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

  private notifyPrefetch(): void {
    if (!this.onPrefetch || this.ringBuffer.length === 0) return;
    const snap = this.getSnapshot();
    const batch = snap.activeItem ? [snap.activeItem, ...snap.prefetchItems] : snap.prefetchItems;
    this.onPrefetch(batch);
  }

  setAutoRotate(enabled: boolean): void {
    this.autoRotateEnabled = Boolean(enabled);
    if (this.autoRotateEnabled && this.state === "ACTIVE_ROTATING" && this.ringBuffer.length > 0) {
      this.startRaf();
    } else {
      this.stopRaf();
    }
    this.emit();
  }

  releaseHoldingQueue(): number {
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

  /* -------------------- Inspect Lock (Hover / Tap / Hold / Keyboard) -------------------- */
  engageInspectLock(source: "hover" | "tap" | "hold" | "keyboard"): void {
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

  releaseInspectLock(immediate = true): void {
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

  toggleInspectLock(source: "tap" | "keyboard" = "tap"): void {
    if (this.state === "INSPECT_LOCKED") {
      this.releaseInspectLock(true);
    } else {
      this.engageInspectLock(source);
    }
  }

  /* -------------------- Unified Pointer Event Handlers (Touch + Mouse + Pen) -------------------- */
  handlePointerEnter(pointerType: string): void {
    if (pointerType === "mouse" || pointerType === "pen") {
      if (this.state === "ACTIVE_ROTATING" || this.state === "INSPECT_LOCKED") {
        this.engageInspectLock("hover");
      }
    }
  }

  handlePointerLeave(pointerType: string): void {
    if (pointerType === "mouse" || pointerType === "pen") {
      if (this.state === "INSPECT_LOCKED" && this.inspectSource === "hover") {
        this.releaseInspectLock(false); // 400ms grace buffer
      }
    }
  }

  handlePointerDown(ev: { pointerId: number; pointerType: string; clientX: number; clientY: number; now?: number }): void {
    if (this.ringBuffer.length === 0 || this.state === "COMMIT_TRANSITION") return;
    const now = ev.now ?? performance.now();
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

    // Touch-and-hold (>= 250ms with < 10px movement) engages temporary INSPECT_LOCKED
    if (this.drag.pointerType === "touch" && !wasLocked) {
      this.holdTimer = setTimeout(() => {
        if (this.drag.active && this.drag.distance < this.cfg.tapMaxMovePx && this.state !== "VECTOR_DRAGGING") {
          this.drag.tempHoldLock = true;
          this.engageInspectLock("hold");
        }
      }, this.cfg.tapMaxDurationMs);
    }
  }

  handlePointerMove(ev: { pointerId: number; clientX: number; clientY: number; now?: number }): void {
    if (!this.drag.active || this.drag.pointerId !== ev.pointerId) return;
    const now = ev.now ?? performance.now();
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
        this.drag.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "RIGHT" : "LEFT") : dy >= 0 ? "DOWN" : "UP";
      }
      this.state = "VECTOR_DRAGGING";
      this.stopRaf();
      const axisDisp = this.drag.lockedAxis === "LEFT" || this.drag.lockedAxis === "RIGHT" ? Math.abs(dx) : Math.abs(dy);
      this.drag.wouldCommit = axisDisp > this.cfg.commitDistancePx || velocity > this.cfg.commitVelocityPxPerMs;
      this.emit();
    }
  }

  handlePointerUp(ev: { pointerId: number; clientX: number; clientY: number; now?: number }): void {
    if (!this.drag.active || this.drag.pointerId !== ev.pointerId) return;
    const now = ev.now ?? performance.now();
    this.clearHoldTimer();

    const dx = ev.clientX - this.drag.startX;
    const dy = ev.clientY - this.drag.startY;
    const distance = Math.hypot(dx, dy);
    const duration = Math.max(1, now - this.drag.startTime);
    const velocity = distance / duration;

    const { pointerType, lockedAxis, wasInspectLocked, tempHoldLock } = this.drag;
    this.drag = emptyDrag();

    // Case A: Committed 4-Way Vector Drag
    if (this.state === "VECTOR_DRAGGING" && lockedAxis) {
      const axisDisp = lockedAxis === "LEFT" || lockedAxis === "RIGHT" ? Math.abs(dx) : Math.abs(dy);
      if (axisDisp > this.cfg.commitDistancePx || velocity > this.cfg.commitVelocityPxPerMs) {
        this.commit(lockedAxis, now);
        return;
      }
      // Snap back below threshold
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

    // Case B: Touch Tap (< 10px & < 250ms) toggles INSPECT_LOCKED cleanly
    if (pointerType === "touch" && distance < this.cfg.tapMaxMovePx && duration < this.cfg.tapMaxDurationMs) {
      this.toggleInspectLock("tap");
      return;
    }

    // Case C: Touch-and-hold released without dragging -> release temporary hold lock
    if (tempHoldLock) {
      this.releaseInspectLock(true);
      return;
    }

    this.emit();
  }

  handlePointerCancel(pointerId: number): void {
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

  /* -------------------- Optional Keyboard Parity -------------------- */
  handleKeyDown(key: string): boolean {
    if (this.ringBuffer.length === 0) return false;
    if (key === "ArrowUp") { this.commit("UP"); return true; }
    if (key === "ArrowDown") { this.commit("DOWN"); return true; }
    if (key === "ArrowLeft") { this.commit("LEFT"); return true; }
    if (key === "ArrowRight") { this.commit("RIGHT"); return true; }
    if (key === " " || key === "Space") { this.toggleInspectLock("keyboard"); return true; }
    return false;
  }

  /* -------------------- State 5: COMMIT_TRANSITION -------------------- */
  commit(direction: CardinalDirection, startedAt?: number): void {
    if (this.ringBuffer.length === 0 || this.state === "COMMIT_TRANSITION") return;
    const t0 = startedAt ?? performance.now();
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
        // Explicit LEFT defer/snooze uses the same hop counter & HOLDING_QUEUE hysteresis
        this.applyDeferWithHysteresis(idx, false);
      } else {
        this.ringBuffer.splice(idx, 1);
        if (this.ringBuffer.length > 0) {
          this.activeIndex = idx % this.ringBuffer.length;
        } else {
          this.activeIndex = 0;
        }
      }

      const latency = Math.max(0, Math.round(performance.now() - t0));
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

    const callbackPromise = Promise.resolve().then(() => this.onCommit?.(item, direction, spec));
    const animPromise = new Promise<void>((resolve) => {
      this.commitTimer = setTimeout(() => {
        this.commitTimer = null;
        resolve();
      }, this.cfg.commitTransitionMs);
    });

    Promise.all([callbackPromise, animPromise]).then(finishAdvance, finishAdvance);
  }

  /* -------------------- State 6: TIMEOUT_REQUEUE (with deferCount >= 2 -> HOLDING_QUEUE) -------------------- */
  triggerTimeout(): void {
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

  private applyDeferWithHysteresis(idx: number, fromTimeout: boolean): void {
    const item = this.ringBuffer[idx];
    if (!item) return;
    const nextCount = (item.deferCount ?? 0) + 1;
    const updated: T = { ...item, deferCount: nextCount };

    if (nextCount >= this.cfg.maxDeferHops) {
      // Prevent infinite recycling -> move to static HOLDING_QUEUE
      this.ringBuffer.splice(idx, 1);
      this.holdingQueue.push(updated);
      this.metrics.routedToHolding += 1;
      if (this.ringBuffer.length > 0) {
        this.activeIndex = idx % this.ringBuffer.length;
      } else {
        this.activeIndex = 0;
      }
      if (fromTimeout) this.onTimeoutRequeue?.(updated, true);
    } else {
      // Re-queue at tail of ring buffer & rotate to next item
      this.ringBuffer.splice(idx, 1);
      this.ringBuffer.push(updated);
      this.activeIndex = this.ringBuffer.length > 0 ? idx % this.ringBuffer.length : 0;
      if (fromTimeout) this.onTimeoutRequeue?.(updated, false);
    }
  }

  /** Step timer explicitly (useful for deterministic unit tests and rAF loop) */
  tick(deltaMs: number): void {
    if (this.state !== "ACTIVE_ROTATING" || !this.autoRotateEnabled || this.ringBuffer.length === 0) return;
    this.remainingMs -= Math.max(0, deltaMs);
    if (this.remainingMs <= 0) {
      this.remainingMs = 0;
      this.triggerTimeout();
      return;
    }
    this.emit();
  }

  private startRaf(): void {
    if (!this.autoRotateEnabled || this.rafId !== null || typeof requestAnimationFrame !== "function") return;
    this.lastTickTs = performance.now();
    const step = (now: number) => {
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

  private stopRaf(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
  }

  private clearHoldTimer(): void {
    if (this.holdTimer) {
      clearTimeout(this.holdTimer);
      this.holdTimer = null;
    }
  }

  destroy(): void {
    this.stopRaf();
    this.clearHoldTimer();
    if (this.hoverGraceTimer) clearTimeout(this.hoverGraceTimer);
    if (this.commitTimer) clearTimeout(this.commitTimer);
    this.listeners.clear();
  }
}

/**
 * Pure TypeScript Hook wrapper (`useTriageCarousel`) compatible with React or headless controllers.
 */
export function useTriageCarousel<T extends TriageCarouselItem = TriageCarouselItem>(
  config: TriageCarouselConfig<T> = {}
) {
  const machine = new TriageCarouselMachine<T>(config);
  return {
    machine,
    getSnapshot: () => machine.getSnapshot(),
    subscribe: (fn: (snap: CarouselSnapshot<T>) => void) => machine.subscribe(fn),
    ingest: (items: T[], preserveActiveId?: string) => machine.ingest(items, preserveActiveId),
    commit: (dir: CardinalDirection) => machine.commit(dir),
    toggleInspectLock: (src?: "tap" | "keyboard") => machine.toggleInspectLock(src),
    setAutoRotate: (enabled: boolean) => machine.setAutoRotate(enabled),
    releaseHoldingQueue: () => machine.releaseHoldingQueue(),
    pointerHandlers: {
      onPointerEnter: (e: { pointerType: string }) => machine.handlePointerEnter(e.pointerType),
      onPointerLeave: (e: { pointerType: string }) => machine.handlePointerLeave(e.pointerType),
      onPointerDown: (e: { pointerId: number; pointerType: string; clientX: number; clientY: number }) =>
        machine.handlePointerDown(e),
      onPointerMove: (e: { pointerId: number; clientX: number; clientY: number }) => machine.handlePointerMove(e),
      onPointerUp: (e: { pointerId: number; clientX: number; clientY: number }) => machine.handlePointerUp(e),
      onPointerCancel: (e: { pointerId: number }) => machine.handlePointerCancel(e.pointerId),
    },
    onKeyDown: (key: string) => machine.handleKeyDown(key),
    destroy: () => machine.destroy(),
  };
}
