"""Comprehensive tests for Timed 4-Way Rotating Triage Carousel FSM (touch parity, 6 states, hysteresis, schema)."""

import shutil
import subprocess
from pathlib import Path
import pytest

TOOL_ROOT = Path(__file__).resolve().parents[1]
CAROUSEL_JS = TOOL_ROOT / "tools" / "bipartite" / "static" / "carousel.js"
CAROUSEL_TS = TOOL_ROOT / "tools" / "bipartite" / "static" / "useTriageCarousel.ts"
APP_CSS = TOOL_ROOT / "tools" / "bipartite" / "static" / "app.css"
INDEX_HTML = TOOL_ROOT / "tools" / "bipartite" / "static" / "index.html"


def test_carousel_deliverables_and_touch_action_present() -> None:
    assert CAROUSEL_TS.is_file(), "Pure TypeScript useTriageCarousel.ts deliverable missing"
    assert CAROUSEL_JS.is_file(), "Browser runtime carousel.js missing"
    ts_src = CAROUSEL_TS.read_text(encoding="utf-8")
    for state in (
        "INGEST_PREFETCH",
        "ACTIVE_ROTATING",
        "INSPECT_LOCKED",
        "VECTOR_DRAGGING",
        "COMMIT_TRANSITION",
        "TIMEOUT_REQUEUE",
    ):
        assert state in ts_src
    assert "export function useTriageCarousel" in ts_src
    assert "touch-action: none" in APP_CSS.read_text(encoding="utf-8")
    html = INDEX_HTML.read_text(encoding="utf-8")
    assert "/static/carousel.js" in html
    assert "hud-up" in html and "hud-down" in html and "hud-left" in html and "hud-right" in html


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js required to execute JS FSM assertions")
def test_carousel_fsm_states_pointer_disambiguation_and_hysteresis() -> None:
    script = f"""
const assert = require("assert");
const {{ useTriageCarousel }} = require({str(CAROUSEL_JS)!r});

async function run() {{
  const commits = [];
  const prefetched = [];
  const timeouts = [];

  const hook = useTriageCarousel({{
    durationMs: 4000,
    hoverGraceMs: 40,       // shortened for fast deterministic test
    tapMaxMovePx: 10,
    tapMaxDurationMs: 40,   // shortened for fast hold test
    axisLockThresholdPx: 18,
    commitDistancePx: 80,
    commitVelocityPxPerMs: 0.5,
    commitTransitionMs: 25, // shortened for fast commit test
    maxDeferHops: 2,
    prefetchCount: 2,
    autoRotateEnabled: true,
    onPrefetch: (batch) => prefetched.push(batch.map((i) => i.id)),
    onCommit: (item, dir, spec) => commits.push({{ id: item.id, dir, sub: spec.subAction }}),
    onTimeoutRequeue: (item, held) => timeouts.push({{ id: item.id, held, hops: item.deferCount }}),
  }});

  // 1. INGEST_PREFETCH + N+2 prefetch window
  hook.ingest([
    {{ id: "a.pdf", rel_path: "a.pdf", filename: "a.pdf", title: "A", type: "pdf" }},
    {{ id: "b.png", rel_path: "b.png", filename: "b.png", title: "B", type: "photo" }},
    {{ id: "c.py", rel_path: "c.py", filename: "c.py", title: "C", type: "code" }},
    {{ id: "d.env", rel_path: "d.env", filename: "d.env", title: "D", type: "file", sensitivity_hints: ["Secret"] }},
  ]);
  let s = hook.getSnapshot();
  assert.strictEqual(s.state, "ACTIVE_ROTATING");
  assert.strictEqual(s.activeItem.id, "a.pdf");
  assert.deepStrictEqual(s.prefetchItems.map((x) => x.id), ["b.png", "c.py"]);
  assert.strictEqual(s.activeSchema.RIGHT.label, "Organize PDF");
  assert.strictEqual(prefetched[0].length, 3); // active + N+2

  // 2. Desktop Mouse Hover -> INSPECT_LOCKED + grace buffer release
  hook.pointerHandlers.onPointerEnter({{ pointerType: "mouse" }});
  assert.strictEqual(hook.getSnapshot().state, "INSPECT_LOCKED");
  hook.pointerHandlers.onPointerLeave({{ pointerType: "mouse" }});
  assert.strictEqual(hook.getSnapshot().state, "INSPECT_LOCKED"); // still locked inside grace buffer
  await new Promise((r) => setTimeout(r, 60));
  assert.strictEqual(hook.getSnapshot().state, "ACTIVE_ROTATING");

  // 3. Touch Tap (<10px, <duration) toggles INSPECT_LOCKED on & off
  hook.pointerHandlers.onPointerDown({{ pointerId: 1, pointerType: "touch", clientX: 100, clientY: 100, now: 1000 }});
  hook.pointerHandlers.onPointerUp({{ pointerId: 1, clientX: 103, clientY: 102, now: 1020 }});
  assert.strictEqual(hook.getSnapshot().state, "INSPECT_LOCKED");
  hook.pointerHandlers.onPointerDown({{ pointerId: 2, pointerType: "touch", clientX: 100, clientY: 100, now: 1100 }});
  hook.pointerHandlers.onPointerUp({{ pointerId: 2, clientX: 101, clientY: 101, now: 1115 }});
  assert.strictEqual(hook.getSnapshot().state, "ACTIVE_ROTATING");

  // 4. Touch-and-Hold (>= tapMaxDurationMs) temporary INSPECT_LOCKED until pointerup
  hook.pointerHandlers.onPointerDown({{ pointerId: 3, pointerType: "touch", clientX: 100, clientY: 100, now: 2000 }});
  await new Promise((r) => setTimeout(r, 60));
  assert.strictEqual(hook.getSnapshot().state, "INSPECT_LOCKED");
  assert.strictEqual(hook.getSnapshot().inspectSource, "hold");
  hook.pointerHandlers.onPointerUp({{ pointerId: 3, clientX: 102, clientY: 102, now: 2060 }});
  assert.strictEqual(hook.getSnapshot().state, "ACTIVE_ROTATING");

  // 5. VECTOR_DRAGGING (>18px axis lock) -> release below 80px & slow -> snaps back
  hook.pointerHandlers.onPointerDown({{ pointerId: 4, pointerType: "touch", clientX: 100, clientY: 100, now: 3000 }});
  hook.pointerHandlers.onPointerMove({{ pointerId: 4, clientX: 140, clientY: 104, now: 3500 }});
  assert.strictEqual(hook.getSnapshot().state, "VECTOR_DRAGGING");
  assert.strictEqual(hook.getSnapshot().drag.lockedAxis, "RIGHT");
  hook.pointerHandlers.onPointerUp({{ pointerId: 4, clientX: 140, clientY: 104, now: 3500 }});
  assert.strictEqual(hook.getSnapshot().state, "ACTIVE_ROTATING");
  assert.strictEqual(commits.length, 0);

  // 6. Velocity flick commit (>0.5px/ms even below 80px) -> COMMIT_TRANSITION -> rotates to b.png
  hook.pointerHandlers.onPointerDown({{ pointerId: 5, pointerType: "touch", clientX: 100, clientY: 200, now: 4000 }});
  hook.pointerHandlers.onPointerMove({{ pointerId: 5, clientX: 100, clientY: 150, now: 4040 }}); // 50px in 40ms = 1.25px/ms UP
  hook.pointerHandlers.onPointerUp({{ pointerId: 5, clientX: 100, clientY: 150, now: 4040 }});
  assert.strictEqual(hook.getSnapshot().state, "COMMIT_TRANSITION");
  assert.strictEqual(hook.getSnapshot().exitDirection, "UP");
  await new Promise((r) => setTimeout(r, 45));
  s = hook.getSnapshot();
  assert.strictEqual(s.state, "ACTIVE_ROTATING");
  assert.strictEqual(commits[0].id, "a.pdf");
  assert.strictEqual(commits[0].dir, "UP");
  assert.strictEqual(s.activeItem.id, "b.png");
  assert.strictEqual(s.activeSchema.RIGHT.label, "Organize Photo");
  assert.strictEqual(s.metrics.commits, 1);

  // 7. TIMEOUT_REQUEUE + deferCount >= 2 -> static HOLDING_QUEUE hysteresis!
  // Item b.png times out (hop 1 -> tail), c.py commits RIGHT, d.env commits DOWN, then b.png times out again (hop 2 -> HOLDING_QUEUE!)
  hook.machine.tick(4000);
  assert.strictEqual(timeouts[0].id, "b.png");
  assert.strictEqual(timeouts[0].held, false);
  assert.strictEqual(timeouts[0].hops, 1);
  assert.strictEqual(hook.getSnapshot().activeItem.id, "c.py");

  // Keyboard parity: Space toggles inspect, ArrowRight commits
  hook.onKeyDown("Space");
  assert.strictEqual(hook.getSnapshot().state, "INSPECT_LOCKED");
  hook.onKeyDown("Space");
  assert.strictEqual(hook.getSnapshot().state, "ACTIVE_ROTATING");
  hook.onKeyDown("ArrowRight");
  await new Promise((r) => setTimeout(r, 45));
  assert.strictEqual(hook.getSnapshot().activeItem.id, "d.env");
  assert.strictEqual(hook.getSnapshot().activeSchema.RIGHT.label, "Quarantine PII");
  hook.onKeyDown("ArrowDown");
  await new Promise((r) => setTimeout(r, 45));

  // Now b.png is back at active slot with deferCount=1 -> next timeout routes to HOLDING_QUEUE!
  assert.strictEqual(hook.getSnapshot().activeItem.id, "b.png");
  hook.machine.tick(4000);
  s = hook.getSnapshot();
  assert.strictEqual(s.holdingQueue.length, 1);
  assert.strictEqual(s.holdingQueue[0].id, "b.png");
  assert.strictEqual(s.ringBuffer.length, 0);
  assert.strictEqual(hook.releaseHoldingQueue(), 1);
  assert.strictEqual(hook.getSnapshot().activeItem.id, "b.png");
  assert.strictEqual(hook.getSnapshot().activeItem.deferCount, 0);

  hook.destroy();
  console.log("ALL_CAROUSEL_FSM_ASSERTIONS_PASSED");
}}

run().catch((err) => {{ console.error(err); process.exit(1); }});
"""
    res = subprocess.run(["node", "-e", script], capture_output=True, text=True, check=False)
    assert res.returncode == 0, f"Node FSM test failed:\nSTDOUT: {res.stdout}\nSTDERR: {res.stderr}"
    assert "ALL_CAROUSEL_FSM_ASSERTIONS_PASSED" in res.stdout
