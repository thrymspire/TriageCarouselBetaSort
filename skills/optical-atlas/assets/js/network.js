/* ==========================================================================
   Optical Atlas — Network Actions, Cockpit Readouts, Route Trace & Workbench
   ========================================================================== */

const sessionEvents = [];

function logEvent(message) {
  sessionEvents.unshift({
    message,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  });
  sessionEvents.length = Math.min(25, sessionEvents.length);
}

function renderLedger() {
  const list = $("ledgerRows");
  list.replaceChildren(...sessionEvents.map(row => el("li", row.time + " · " + row.message)));
  if (!sessionEvents.length) list.append(el("li", "No actions in this session yet."));
}

function renderReadout() {
  const rows = current();
  const ids = new Set(rows.map(e => e.id));
  const count = arcs.filter(p => ids.has(p.a) && ids.has(p.b)).length;
  $("readout").replaceChildren(
    ...[
      [rows.length, "Entries in layer"],
      [count, "Documented links"],
      [rows.filter(e => reviewed.has(e.id)).length, "Reviewed in layer"],
      [bookmarks.size, "Saved in atlas"]
    ].map(([n, t]) => {
      const k = el("span", null, "metric");
      k.append(withSeal(el("strong", String(n))), el("small", t));
      return k;
    })
  );
  set(
    "expandedReadout",
    "Selected: " + byId.get(selection).title + " · " + rows.length + " entries · " + count + " documented links"
  );
}

function snapshot() {
  const shot = document.createElement("canvas");
  shot.width = can.width;
  shot.height = can.height;
  const c = shot.getContext("2d");
  if (!c) return;
  c.drawImage(can, 0, 0);
  c.scale(dpr, dpr);
  c.font = "bold 12px system-ui";
  c.textBaseline = "middle";
  c.textAlign = "center";
  for (const [id, btn] of nodes) {
    if (btn.hidden) continue;
    const x = parseFloat(btn.style.left);
    const y = parseFloat(btn.style.top);
    c.beginPath();
    c.arc(x, y, 19, 0, Math.PI * 2);
    c.fillStyle = id === selection ? "#0e678e" : "#0b1531";
    c.fill();
    c.strokeStyle = id === selection ? "#80f4ff" : "#939ed970";
    c.stroke();
    c.fillStyle = "#eff6ff";
    c.fillText(byId.get(id).symbol, x, y);
  }
  c.textAlign = "left";
  c.font = "bold 14px system-ui";
  const glow = c.createLinearGradient(14, 16, 32, 33);
  glow.addColorStop(0, "#44eaff");
  glow.addColorStop(0.56, "#36bddb");
  glow.addColorStop(1, "#b482ff");
  c.lineWidth = 2;
  c.strokeStyle = glow;
  c.beginPath();
  c.arc(23, 24, 7, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = glow;
  c.beginPath();
  c.arc(23, 24, 3, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#eef7ff";
  c.fillText(D.title + " · " + byId.get(selection).title, 38, 25);
  shot.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = el("a");
    a.href = url;
    a.download = D.id + "-globe.png";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    logEvent("Saved a globe PNG");
    OpticalAtlasHooks.dispatchAction("snapshot", selection);
  });
}

function toast(s) {
  set("toast", s);
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $("toast").hidden = true;
  }, 2600);
}

function linkKey(a, b) {
  return [a, b].sort().join("/");
}

function graphPath(a, b) {
  if (!byId.has(a) || !byId.has(b)) return [];
  const seen = new Map([[a, null]]);
  const q = [a];
  for (let i = 0; i < q.length; i++) {
    const id = q[i];
    if (id === b) {
      const out = [];
      for (let t = id; t !== null; t = seen.get(t)) out.unshift(t);
      return out;
    }
    for (const n of adjacency.get(id)) {
      if (!seen.has(n)) {
        seen.set(n, id);
        q.push(n);
      }
    }
  }
  return [];
}

function nodeLinks(id) {
  return [...(adjacency.get(id) || [])];
}

function routeDisplay(path) {
  pathIds = path;
  pathEdges = new Set(path.slice(1).map((e, i) => linkKey(e, path[i])));
  $("tracePanel").hidden = !path.length;
  const out = $("traceOutput");
  out.replaceChildren();
  if (path.length) {
    const row = el("div", null, "path-row");
    path.forEach((id, i) => {
      if (i) row.append(el("span", "›"));
      row.append(
        button(byId.get(id).title, () => {
          select(id, true, true);
          announce("Centered " + byId.get(id).title);
        })
      );
    });
    out.append(
      withSeal(el("strong", path.length === 1 ? "Same entry" : path.length - 1 + " connected " + (path.length === 2 ? "step" : "steps"))),
      row
    );
  }
  renderReadout();
  queue();
}

function startTour() {
  tour = current().map(e => e.id);
  tourIndex = Math.max(0, tour.indexOf(selection));
  $("tourPanel").hidden = false;
  set("tourBtn", "Restart tour");
  tourStep(0);
}

function tourStep(delta) {
  if (!tour.length) return;
  tourIndex = clamp(tourIndex + delta, 0, tour.length - 1);
  const id = tour[tourIndex];
  select(id, true, true);
  set("tourText", "Stop " + (tourIndex + 1) + " of " + tour.length + " · " + byId.get(id).title);
  withSeal($("tourText"));
  $("prevStop").disabled = tourIndex === 0;
  $("nextStop").disabled = tourIndex === tour.length - 1;
  announce($("tourText").textContent);
}

function endTour() {
  tour = [];
  $("tourPanel").hidden = true;
  set("tourBtn", "Start tour");
}

function showCompare() {
  const rows = [byId.get($("compareA").value), byId.get($("compareB").value)].filter(Boolean);
  const out = $("comparison");
  out.replaceChildren(
    ...rows.map(e => {
      const c = el("section", null, "compare-card");
      c.append(withSeal(el("p", names.get(e.group), "eyebrow")), el("strong", e.symbol), el("h3", e.title), el("p", e.summary));
      if (e.example) c.append(el("p", e.example, "example"));
      return c;
    })
  );
}

function switchLab(update = {}) {
  Object.assign(labState, update);
  for (const x of ["bloom", "dispersion", "signals"]) {
    $(x).value = labState[x];
    set(x + "-out", labState[x] + "%");
  }
  for (const x of ["gridlines", "autorotate"]) $(x).checked = labState[x];
  save();
  queue();
}

function initNetwork() {
  for (const id of ["traceFrom", "traceTo", "compareA", "compareB"]) {
    const e = $(id);
    for (const node of D.entries) e.append(optn(node.id, node.title));
  }
  $("traceBtn").hidden = !arcs.length;
  $("compareBtn").hidden = D.entries.length < 2;
  const choosePair = (a, b) => {
    $(a).value = selection;
    $(b).value = nodeLinks(selection)[0] || D.entries.find(x => x.id !== selection)?.id || selection;
  };
  $("onlySaved").onchange = renderGrid;
  $("tourBtn").onclick = startTour;
  $("prevStop").onclick = () => tourStep(-1);
  $("nextStop").onclick = () => tourStep(1);
  $("endTour").onclick = () => {
    endTour();
    $("tourBtn").focus();
  };
  $("traceBtn").onclick = () => {
    choosePair("traceFrom", "traceTo");
    set("traceError", "");
    $("trace").showModal();
  };
  $("runTrace").onclick = () => {
    const a = $("traceFrom").value;
    const b = $("traceTo").value;
    const path = graphPath(a, b);
    if (!path.length) {
      set("traceError", "No documented route connects these entries.");
      return;
    }
    layer = "all";
    $("layer").value = "all";
    renderGroupPills();
    setupNodes();
    routeDisplay(path);
    $("trace").close();
    if ($("entryCard").open) $("entryCard").close("globe");
    select(a, true, true);
    toast(path.length === 1 ? "Same entry selected" : path.length - 1 + " links traced");
    logEvent("Traced " + byId.get(a).title + " to " + byId.get(b).title);
    OpticalAtlasHooks.dispatchAction("trace", a, { to: b, steps: path.length - 1 });
  };
  $("clearTrace").onclick = () => {
    routeDisplay([]);
    $("traceBtn").focus();
    toast("Route cleared");
    logEvent("Cleared route");
  };
  $("compareBtn").onclick = () => {
    choosePair("compareA", "compareB");
    showCompare();
    $("compare").showModal();
  };
  $("compareA").onchange = showCompare;
  $("compareB").onchange = showCompare;
  $("labBtn").onclick = () => $("lab").showModal();
  for (const id of ["bloom", "dispersion", "signals"]) {
    $(id).oninput = e => switchLab({ [id]: Number(e.target.value) });
  }
  for (const id of ["gridlines", "autorotate"]) {
    $(id).onchange = e => switchLab({ [id]: e.target.checked });
  }
  $("presetAurora").onclick = () => {
    theme = "aurora";
    switchLab({ bloom: 72, dispersion: 64, signals: 62, gridlines: true, autorotate: false });
    settings();
    toast("Aurora preset");
  };
  $("presetPrism").onclick = () => {
    theme = "ocean";
    switchLab({ bloom: 96, dispersion: 100, signals: 82, gridlines: true, autorotate: false });
    settings();
    toast("Prism preset");
  };
  $("presetQuiet").onclick = () => {
    theme = "aurora";
    switchLab({ bloom: 20, dispersion: 18, signals: 0, gridlines: false, autorotate: false });
    settings();
    toast("Quiet preset");
  };
  $("find").addEventListener("keydown", e => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const options = [...$("results").querySelectorAll("button")];
    if (!options.length) return;
    if (e.target === $("findInput") && ["Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = options.indexOf(document.activeElement);
    const n =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? options.length - 1
          : e.key === "ArrowDown"
            ? Math.min(i + 1, options.length - 1)
            : i <= 0
              ? -1
              : i - 1;
    (options[n] || $("findInput")).focus();
  });
  const stageHome = $("atlas");
  const before = $("detail");
  $("expandBtn").onclick = () => {
    $("expandedStage").append(stage);
    $("expanded").showModal();
    renderReadout();
    resize();
    queue();
    logEvent("Opened expanded globe");
  };
  $("expanded").addEventListener("close", () => {
    stageHome.insertBefore(stage, before);
    resize();
    queue();
    $("expandBtn").focus();
  });
  $("capture").onclick = snapshot;
  $("ledgerBtn").onclick = () => {
    renderLedger();
    $("ledger").showModal();
  };
  switchLab();
}
