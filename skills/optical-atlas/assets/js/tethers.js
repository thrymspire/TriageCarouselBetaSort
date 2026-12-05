/* ==========================================================================
   Optical Atlas — Source-Anchored Spring Pop-Outs, Full Ribbon Bounce & Threads
   All coordinate math runs in DOM/SVG without depending on WebGL.
   ========================================================================== */

let threadOwner = null;
let threadFrame = 0;
let threadTop = false;
let popMotion = null;
let closingCard = false;
let angleMotion = 0;

const threadLayer = $("popupThread");
const bodyThread = $("bodyThread");

function viewportRect(node) {
  if (!node?.isConnected || node.hidden || !node.getClientRects().length) return null;
  const r = node.getBoundingClientRect();
  return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth ? r : null;
}

function coords(r) {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function edge(r, axis, sign, near) {
  return axis === "x"
    ? [sign > 0 ? r.right : r.left, clamp(near, r.top + Math.min(r.height / 2, 10), r.bottom - Math.min(r.height / 2, 10))]
    : [clamp(near, r.left + Math.min(r.width / 2, 10), r.right - Math.min(r.width / 2, 10)), sign > 0 ? r.bottom : r.top];
}

function curveBetween(a, b) {
  const s = coords(a);
  const t = coords(b);
  const dx = t.x - s.x;
  const dy = t.y - s.y;
  const sx = dx >= 0 ? 1 : -1;
  const sy = dy >= 0 ? 1 : -1;
  const gapX = Math.max(b.left - a.right, a.left - b.right);
  const gapY = Math.max(b.top - a.bottom, a.top - b.bottom);
  if (gapX < 1 && gapY < 1) return null;
  const axis = gapX > 0 && (gapY <= 0 || gapX > gapY * 0.65) ? "x" : "y";
  const sg = axis === "x" ? sx : sy;
  const one = edge(a, axis, sg, axis === "x" ? t.y : t.x);
  const two = edge(b, axis, -sg, axis === "x" ? s.y : s.x);
  const d = Math.max(7, Math.min(165, (axis === "x" ? Math.abs(two[0] - one[0]) : Math.abs(two[1] - one[1])) * 0.52));
  const p1 = [one[0] + (axis === "x" ? sg * d : 0), one[1] + (axis === "y" ? sg * d : 0)];
  const p2 = [two[0] - (axis === "x" ? sg * d : 0), two[1] - (axis === "y" ? sg * d : 0)];
  const co = p => p.map(x => Math.round(x * 10) / 10).join(" ");
  return { path: "M " + co(one) + " C " + co(p1) + " " + co(p2) + " " + co(two), one, two };
}

function paintThread(svg, source, destination) {
  const a = viewportRect(source);
  const b = viewportRect(destination);
  const p = a && b ? curveBetween(a, b) : null;
  const group = svg.querySelector("g");
  group.style.display = p ? "" : "none";
  svg.dataset.connected = p ? "true" : "false";
  if (!p) return;
  svg.querySelectorAll("path").forEach(x => {
    if (x.getAttribute("d") !== p.path) x.setAttribute("d", p.path);
  });
  [p.one, p.two].forEach(([x, y], i) => {
    const dot = svg.querySelectorAll("circle")[i];
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
  });
}

function threadTick() {
  threadFrame = 0;
  if (threadOwner) {
    const { source, dest } = threadOwner;
    if (!source?.isConnected || !dest?.isConnected || dest.hidden || (dest.tagName === "DIALOG" && !dest.open)) {
      hidePopupThread(dest);
      return;
    }
    paintThread(threadLayer.querySelector("svg"), source, dest);
    if (popMotion || camera || performance.now() < angleMotion) {
      threadFrame = requestAnimationFrame(threadTick);
    }
  }
}

function threadRefresh() {
  if (!threadFrame) threadFrame = requestAnimationFrame(threadTick);
}

function showPopupThread(source, dest) {
  if (!source || !dest) return;
  const was = threadOwner;
  threadOwner = { source, dest };
  threadLayer.hidden = false;
  if (!threadTop && typeof threadLayer.showPopover === "function") {
    try {
      threadLayer.showPopover();
      threadTop = true;
    } catch {}
  }
  if (!threadTop) threadLayer.dataset.fallback = "true";
  threadLayer.dataset.type = dest.tagName === "DIALOG" ? "dialog" : "compact";
  if (!was || was.dest !== dest) {
    threadLayer.classList.remove("thread-ignite");
    requestAnimationFrame(() => {
      if (threadOwner?.dest === dest) threadLayer.classList.add("thread-ignite");
    });
  }
  angleMotion = performance.now() + (isReduced() ? 0 : 720);
  threadRefresh();
}

function hidePopupThread(dest) {
  if (!threadOwner || (dest && threadOwner.dest !== dest)) return;
  threadOwner = null;
  if (threadTop) {
    try {
      threadLayer.hidePopover();
    } catch {}
    threadTop = false;
  }
  threadLayer.hidden = true;
  threadLayer.classList.remove("thread-ignite");
}

function originNode(origin, id) {
  return origin?.closest(".catalog-tile") || origin || nodes.get(id) || $("atlasActions");
}

function popupTargetPosition(d, source) {
  d.style.removeProperty("--dialog-x");
  d.style.removeProperty("--dialog-y");
  d.classList.remove("source-positioned");
  if (innerWidth < 760 || !source) return;
  const a = viewportRect(source);
  if (!a) return;
  const w = d.offsetWidth;
  const h = d.offsetHeight;
  const pad = 18;
  const gutter = 42;
  const left = a.left - gutter - w;
  const right = a.right + gutter;
  if (left < pad && right + w > innerWidth - pad) return;
  const x = right + w <= innerWidth - pad && a.left + a.width / 2 < innerWidth * 0.57 ? right : left >= pad ? left : right;
  d.style.setProperty("--dialog-x", clamp(x, pad, innerWidth - pad - w) + "px");
  d.style.setProperty("--dialog-y", clamp(a.top + a.height * 0.25 - h * 0.28, pad, Math.max(pad, innerHeight - pad - h)) + "px");
  d.classList.add("source-positioned");
}

/* Full Ribbon Bounce Trigger (entry card suspended capsule + staggered pills) */
function triggerRibbonBounce(phase) {
  const d = $("entryCard");
  if (!d) return;
  if (isReduced()) {
    delete d.dataset.ribbonBounce;
    return;
  }
  delete d.dataset.ribbonBounce;
  // Force reflow so switching between connected cards replays the full bounce
  void d.offsetWidth;
  d.dataset.ribbonBounce = phase;
}

/* Multi-stage damped spring pop-out & reverse pull-back */
function animateCard(open, source, done) {
  const d = $("entryCard");
  if (popMotion) {
    const old = popMotion;
    popMotion = null;
    old.cancel();
  }
  const a = viewportRect(source);
  const b = viewportRect(d);
  if (!a || !b || isReduced() || typeof d.animate !== "function") {
    done?.();
    threadRefresh();
    return;
  }
  const p = coords(a);
  const q = coords(b);
  const mx = clamp(p.x - q.x, -innerWidth * 0.67, innerWidth * 0.67);
  const my = clamp(p.y - q.y, -innerHeight * 0.65, innerHeight * 0.65);
  const sc = clamp(Math.min(a.width / b.width, a.height / b.height), 0.16, 0.7);
  const tilt = mx >= 0 ? -4.5 : 4.5;

  const start = {
    transform: `perspective(920px) translate3d(${mx}px, ${my}px, 0) scale(${sc}) rotateX(8deg) rotateY(${tilt}deg)`,
    opacity: 0
  };
  const overshoot = {
    offset: 0.56,
    transform: `perspective(920px) translate3d(${Math.round(-mx * 0.025)}px, ${Math.round(-my * 0.025)}px, 0) scale(1.042) rotateX(-1.2deg) rotateY(0deg)`,
    opacity: 1
  };
  const recoil = {
    offset: 0.78,
    transform: "perspective(920px) translate3d(0, 0, 0) scale(0.991) rotateX(0.4deg)",
    opacity: 1
  };
  const microSettle = {
    offset: 0.91,
    transform: "perspective(920px) translate3d(0, 0, 0) scale(1.005)",
    opacity: 1
  };
  const end = {
    transform: "perspective(920px) translate3d(0, 0, 0) scale(1)",
    opacity: 1
  };

  const closeAntic = {
    offset: 0.18,
    transform: "perspective(920px) translate3d(0, 0, 0) scale(1.022)",
    opacity: 1
  };

  const frames = open ? [start, overshoot, recoil, microSettle, end] : [end, closeAntic, start];
  const anim = d.animate(frames, {
    duration: open ? 470 : 265,
    easing: open ? "cubic-bezier(0.2, 0.88, 0.28, 1)" : "cubic-bezier(0.5, 0.04, 0.78, 0.18)",
    fill: "none"
  });

  popMotion = anim;
  angleMotion = performance.now() + (open ? 740 : 320);
  threadRefresh();
  anim.finished.then(
    () => {
      if (popMotion !== anim) return;
      popMotion = null;
      done?.();
      threadRefresh();
    },
    () => {
      if (popMotion === anim) popMotion = null;
    }
  );
}

function closeEntryMotion(value = "") {
  const d = $("entryCard");
  if (!d.open || closingCard) return;
  closingCard = true;
  triggerRibbonBounce("out");
  animateCard(false, originNode(cardOrigin, cardId), () => {
    closingCard = false;
    delete d.dataset.ribbonBounce;
    d.close(value);
  });
}

function ribbonButton(icon, label, fn, cls = "") {
  const x = button(icon, fn, "ribbon-action " + cls);
  x.setAttribute("aria-label", label);
  x.title = label;
  return x;
}

function pulseNodeRibbon() {
  const r = $("nodeRibbon");
  if (!r || isReduced()) return;
  delete r.dataset.pop;
  void r.offsetWidth;
  r.dataset.pop = "bounce";
}

function buildNodeRibbon() {
  const r = $("nodeRibbon");
  const inspect = ribbonButton("◇", "Open selected node card", () => {
    pulseWave(inspect);
    openCard(selection, nodes.get(selection) || $("atlasActions"));
  });
  const saveBtn = ribbonButton("☆", "Save selected node", () => {
    pulseWave(saveBtn);
    toggleSaved(selection);
    renderNodeRibbon();
  });
  const trace = ribbonButton("↝", "Trace from selected node", () => {
    pulseWave(trace);
    runRelatedDialog(selection, "trace");
  });
  inspect.id = "ribbonInspect";
  saveBtn.id = "ribbonSave";
  trace.id = "ribbonTrace";
  [inspect, saveBtn, trace].forEach((btn, idx) => btn.style.setProperty("--i", String(idx)));
  r.append(inspect, saveBtn, trace);
}

function renderNodeRibbon() {
  const r = $("nodeRibbon");
  const node = nodes.get(selection);
  const box = $("detail");
  const shown = view === "atlas" && node && !node.hidden && !drag;
  if (!shown) {
    r.hidden = true;
    paintThread(bodyThread, null, null);
    threadRefresh();
    return;
  }
  const x = parseFloat(node.style.left);
  const y = parseFloat(node.style.top);
  r.hidden = false;
  const rw = r.offsetWidth;
  let left = x + 30;
  if (left + rw > w - 13) left = x - 30 - rw;
  r.style.left = clamp(left, 13, Math.max(13, w - 13 - rw)) + "px";
  r.style.top = clamp(y - r.offsetHeight / 2, 58, Math.max(58, h - 77)) + "px";
  const saved = bookmarks.has(selection);
  const linkCount = nodeLinks(selection).length;
  const b = $("ribbonSave");
  if (b) {
    b.textContent = saved ? "★" : "☆";
    b.setAttribute("aria-label", saved ? "Remove selected node bookmark" : "Save selected node");
    b.setAttribute("aria-pressed", String(saved));
  }
  $("ribbonTrace").hidden = !linkCount;
  paintThread(bodyThread, node, $("expanded").open ? r : box);
  if (threadOwner) threadRefresh();
}

function initTethers() {
  buildNodeRibbon();
  document.querySelector("#entryCard [data-close]").addEventListener("click", () => closeEntryMotion());
  $("entryCard").addEventListener("cancel", e => {
    e.preventDefault();
    closeEntryMotion();
  });
  $("entryCard").addEventListener("close", e => {
    closingCard = false;
    delete e.target.dataset.ribbonBounce;
    if (popMotion) {
      const old = popMotion;
      popMotion = null;
      old.cancel();
    }
    hidePopupThread(e.target);
    e.target.classList.remove("source-positioned");
  });
  window.addEventListener("resize", () => {
    if ($("entryCard").open) popupTargetPosition($("entryCard"), originNode(cardOrigin, cardId));
    renderNodeRibbon();
    threadRefresh();
  });
  document.addEventListener(
    "scroll",
    () => {
      threadRefresh();
      if (view === "atlas") renderNodeRibbon();
    },
    true
  );
}
