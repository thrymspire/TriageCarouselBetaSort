"use strict";

/* ==========================================================================
   Optical Atlas — Core State, Perspective 3D Globe & WebGL2 Optical Lens
   ========================================================================== */

const D = JSON.parse(document.getElementById("atlas-data").textContent);
const $ = id => document.getElementById(id);
const prefs = matchMedia("(prefers-reduced-motion: reduce)");
const key = "optical-atlas:" + D.id;

const byId = new Map(D.entries.map(x => [x.id, x]));
const names = new Map(D.groups.map(g => [g.id, g.label]));

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(key) || "{}") || {};
} catch {}

const bookmarks = new Set(Array.isArray(saved.bookmarks) ? saved.bookmarks.filter(id => byId.has(id)) : []);
const reviewed = new Set(Array.isArray(saved.reviewed) ? saved.reviewed.filter(id => byId.has(id)) : []);
const checklistState = saved.checklist && typeof saved.checklist === "object" ? { ...saved.checklist } : {};

const labState = { bloom: 72, dispersion: 64, signals: 62, gridlines: true, autorotate: false };
for (const k of Object.keys(labState)) {
  const v = saved.labState?.[k];
  if (typeof v === typeof labState[k]) {
    labState[k] = typeof v === "number" ? Math.max(0, Math.min(100, v)) : v;
  }
}

const VALID_THEMES = ["aurora", "abyss", "arctic", "ocean", "violet"];
const defaultTheme = VALID_THEMES.includes(D.theme) ? D.theme : "aurora";

let toastTimer;
let pathIds = [];
let pathEdges = new Set();
let tour = [];
let tourIndex = 0;
let camera = null;
let selectedAt = 0;

let view = "atlas";
let layer = "all";
let selection = D.entries[0].id;
let yaw = 0.12;
let pitch = 0.12;
let zoom = 1;
let qi = 0;
let answered = false;
let qcount = 0;
let correct = 0;
let quizDone = false;
let theme = VALID_THEMES.includes(saved.theme) ? saved.theme : defaultTheme;
let density = ["compact", "standard", "detailed"].includes(saved.density) ? saved.density : "standard";
let live = saved.live !== false;
let reduced = !!saved.reduced;

const adjacency = new Map(D.entries.map(e => [e.id, new Set()]));
for (const e of D.entries) {
  for (const id of e.links || []) {
    if (adjacency.has(id)) {
      adjacency.get(e.id).add(id);
      adjacency.get(id).add(e.id);
    }
  }
}

let stage = $("stage");
let can = $("scene");
let opt = $("optic");
let ctx = can.getContext("2d");
let gl = null;
let gpu = null;
let w = 0;
let h = 0;
let dpr = 1;
let last = 0;
let frame = 0;
let dirty = true;
let pointer = [0.5, 0.5];
let hover = 0;
let hit = -10000;
let drag = null;
let ignoreClick = false;
let nodes = new Map();
let opticalFailed = false;

const clamp = (v, a, b) => Math.max(a, Math.min(v, b));

/* HOOKS_MODULE */

function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        reviewed: [...reviewed],
        bookmarks: [...bookmarks],
        checklist: checklistState,
        labState,
        theme,
        density,
        live,
        reduced
      })
    );
  } catch {}
}

function set(id, t) {
  const node = $(id);
  if (node) node.textContent = t;
}

function el(tag, t, cls) {
  const x = document.createElement(tag);
  if (t != null) x.textContent = t;
  if (cls) x.className = cls;
  return x;
}

function atlasSeal() {
  const mark = el("span", null, "atlas-seal");
  mark.setAttribute("aria-hidden", "true");
  return mark;
}

function withSeal(node) {
  node.classList.add("seal-lockup");
  node.prepend(atlasSeal());
  return node;
}

function sealCorner(node) {
  node.classList.add("seal-corner");
  node.prepend(atlasSeal());
  return node;
}

function applyStaticSeals() {
  for (const node of document.querySelectorAll("[data-atlas-seal]")) withSeal(node);
  for (const node of document.querySelectorAll("[data-corner-seal]")) sealCorner(node);
}

function button(t, fn, cls) {
  const b = el("button", t, cls);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function optn(id, text) {
  const o = el("option", text);
  o.value = id;
  return o;
}

function current() {
  return layer === "all" ? D.entries : D.entries.filter(x => x.group === layer);
}

function norm(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll("ς", "σ");
}

function find(s, rows = D.entries) {
  const q = norm(s).trim();
  if (!q) return rows;
  return rows.filter(e => {
    const fieldValues = e.fields ? Object.values(e.fields) : [];
    const blob = [
      e.title,
      e.symbol,
      e.summary,
      e.example,
      e.meta,
      ...(e.tags || []),
      ...(e.badges || []),
      ...fieldValues,
      names.get(e.group)
    ].join(" ");
    return norm(blob).includes(q);
  });
}

function progress() {
  set("count", reviewed.size + " / " + D.entries.length + " reviewed");
  $("progress").max = D.entries.length;
  $("progress").value = reviewed.size;
}

function announce(s) {
  set("status", s);
}

function setLayer(nextLayer) {
  if (nextLayer !== "all" && !names.has(nextLayer)) nextLayer = "all";
  layer = nextLayer;
  $("layer").value = layer;
  renderGroupPills();
  logEvent("Changed layer to " + (names.get(layer) || "All entries"));
  OpticalAtlasHooks.emit("filter", { layer, query: $("filter").value });
  endTour();
  routeDisplay([]);
  setupNodes();
  if (!current().some(x => x.id === selection) && current().length) {
    selection = current()[0].id;
  }
  flyTo(selection);
  renderDetail();
  if (view === "catalog") renderGrid();
  queue();
}

function renderGroupPills() {
  const wrap = $("groupPills");
  if (!wrap) return;
  wrap.replaceChildren();
  const makePill = (id, label, count) => {
    const b = button("", () => setLayer(id), "group-pill" + (layer === id ? " active" : ""));
    b.setAttribute("aria-pressed", String(layer === id));
    b.append(document.createTextNode(label), el("span", String(count), "pill-count"));
    return b;
  };
  wrap.append(makePill("all", "All", D.entries.length));
  for (const g of D.groups) {
    const count = D.entries.filter(e => e.group === g.id).length;
    wrap.append(makePill(g.id, g.label, count));
  }
}

function renderEntryFields(entry) {
  if (!entry.fields || typeof entry.fields !== "object") return null;
  const pairs = Object.entries(entry.fields).filter(([, v]) => v != null && String(v).trim() !== "");
  if (!pairs.length) return null;
  const dl = el("dl", null, "card-fields");
  for (const [k, v] of pairs) {
    const box = el("div", null, "card-field");
    box.append(el("dt", k), el("dd", String(v)));
    dl.append(box);
  }
  return dl;
}

function renderEntryBadges(entry) {
  const list = [...(entry.badges || [])];
  if (!list.length) return null;
  const wrap = el("div", null, "tile-badges");
  for (const badge of list) wrap.append(el("span", badge, "entry-badge"));
  return wrap;
}

function renderEntryRichBlocks(entry, container) {
  if (Array.isArray(entry.metrics) && entry.metrics.length) {
    const grid = el("div", null, "card-metrics");
    for (const m of entry.metrics) {
      const box = el("div", null, "card-metric");
      box.append(el("strong", String(m.value)), el("small", String(m.label)));
      grid.append(box);
    }
    container.append(grid);
  }

  if (entry.callout && entry.callout.text) {
    const c = el("aside", null, "card-callout");
    c.dataset.tone = entry.callout.tone || "note";
    if (entry.callout.title) c.append(el("strong", entry.callout.title));
    c.append(el("p", entry.callout.text));
    container.append(c);
  }

  const fields = renderEntryFields(entry);
  if (fields) container.append(fields);

  if (entry.code && entry.code.text) {
    const wrap = el("div", null, "card-code-wrap");
    const head = el("div", null, "card-code-head");
    head.append(el("span", entry.code.lang || "code"));
    const copyBtn = button("Copy", () => {
      navigator.clipboard?.writeText(entry.code.text).then(
        () => toast("Copied snippet"),
        () => toast("Clipboard unavailable")
      );
    }, "card-code-copy");
    head.append(copyBtn);
    const pre = el("pre", null, "card-code");
    pre.append(el("code", entry.code.text));
    wrap.append(head, pre);
    container.append(wrap);
  }

  if (Array.isArray(entry.checklist) && entry.checklist.length) {
    const ul = el("ul", null, "card-checklist");
    const checkedIndices = new Set(Array.isArray(checklistState[entry.id]) ? checklistState[entry.id] : []);
    entry.checklist.forEach((item, idx) => {
      const li = el("li");
      const lbl = el("label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = checkedIndices.has(idx);
      cb.addEventListener("change", () => {
        cb.checked ? checkedIndices.add(idx) : checkedIndices.delete(idx);
        checklistState[entry.id] = [...checkedIndices];
        save();
        OpticalAtlasHooks.dispatchAction("checklist", entry.id, { index: idx, checked: cb.checked });
      });
      lbl.append(cb, el("span", item));
      li.append(lbl);
      ul.append(li);
    });
    container.append(ul);
  }

  if (Array.isArray(entry.resources) && entry.resources.length) {
    const links = el("div", null, "card-resources");
    for (const r of entry.resources) {
      const a = el("a", r.label + " ↗", "resource-link");
      a.href = r.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      links.append(a);
    }
    container.append(links);
  }
}

function select(id, go = false, center = false) {
  if (!byId.has(id)) return;
  const e = byId.get(id);
  const changed = selection !== id;
  if (layer !== "all" && e.group !== layer) {
    layer = "all";
    $("layer").value = layer;
    renderGroupPills();
    setupNodes();
  }
  selection = id;
  logEvent("Inspected " + e.title);
  OpticalAtlasHooks.emit("select", { entry: e });
  selectedAt = performance.now();
  if (center) flyTo(id);
  if (go) setView("atlas");
  renderDetail();
  if (changed && typeof pulseNodeRibbon === "function") pulseNodeRibbon();
  queue();
}

function renderDetail() {
  const e = byId.get(selection);
  const box = $("detail");
  if (!e || !box) return;
  set("layerTag", "Inspect " + e.title);
  renderReadout();
  box.replaceChildren(
    withSeal(el("p", names.get(e.group), "eyebrow")),
    el("div", e.symbol, "detail-symbol"),
    el("h2", e.title)
  );
  if (e.subtitle) box.append(el("p", e.subtitle, "card-subtitle"));
  if (e.meta) box.append(el("p", e.meta, "detail-meta"));
  const badges = renderEntryBadges(e);
  if (badges) box.append(badges);
  box.append(el("p", e.summary));
  renderEntryRichBlocks(e, box);
  if (e.example) box.append(el("p", e.example, "example"));

  const a = el("div", null, "detail-actions");
  const reviewBtn = button(reviewed.has(e.id) ? "Reviewed ✓" : "Mark reviewed", () => {
    toggleReviewed(e.id);
    $("review")?.focus();
    announce(reviewed.has(e.id) ? e.title + " marked reviewed" : e.title + " unmarked");
  });
  reviewBtn.id = "review";
  reviewBtn.setAttribute("aria-pressed", String(reviewed.has(e.id)));
  reviewBtn.dataset.glass = "";

  const openCardBtn = button("Spotlight card", () => {
    openCard(e.id, nodes.get(e.id) || openCardBtn);
  });
  openCardBtn.dataset.glass = "";

  const mark = button(bookmarks.has(e.id) ? "Saved ★" : "Save entry", () => {
    toggleSaved(e.id);
    $("bookmark")?.focus();
  });
  mark.id = "bookmark";
  mark.setAttribute("aria-pressed", String(bookmarks.has(e.id)));

  a.append(reviewBtn, openCardBtn, mark);
  box.append(a);

  const links = nodeLinks(e.id).map(id => byId.get(id));
  if (links.length) {
    box.append(el("p", "Related entries", "detail-meta"));
    const g = el("div", null, "links");
    for (const r of links) {
      g.append(
        button(r.title, () => {
          select(r.id, true, true);
          const head = $("detail").querySelector("h2");
          head.setAttribute("tabindex", "-1");
          head.focus();
        })
      );
    }
    box.append(g);
  }
  for (const [id, b] of nodes) b.setAttribute("aria-pressed", String(id === e.id));
}

function renderGrid() {
  const g = $("grid");
  if (!g) return;
  g.dataset.density = density;
  g.replaceChildren();
  const onlySaved = $("onlySaved").checked;
  const onlyUnrev = $("onlyUnreviewed")?.checked;
  const list = find($("filter").value, current()).filter(
    e => (!onlySaved || bookmarks.has(e.id)) && (!onlyUnrev || !reviewed.has(e.id))
  );
  set("gridCount", list.length + " of " + D.entries.length + " shown");
  if (!list.length) {
    g.append(
      withSeal(
        el(
          "p",
          onlySaved
            ? "No saved entries match this filter."
            : onlyUnrev
              ? "All entries in this view are reviewed."
              : "No matching entries."
        )
      )
    );
    return;
  }
  for (const e of list) g.append(catalogTile(e));
}

function renderResults() {
  const g = $("results");
  g.replaceChildren();
  const rows = find($("findInput").value);
  if (!rows.length) {
    g.append(el("p", "No matching entries."));
    return;
  }
  for (const e of rows) {
    const b = button(e.symbol + " · " + e.title, () => {
      $("find").close();
      select(e.id, true, true);
      const head = $("detail").querySelector("h2");
      head.tabIndex = -1;
      head.focus();
    });
    g.append(b);
  }
}

function setView(v) {
  hidePeek();
  closeMenu();
  view = v;
  if (v !== "atlas") {
    paintThread(bodyThread, null, null);
    $("nodeRibbon").hidden = true;
  }
  $("atlas-controls").hidden = v !== "atlas";
  for (const id of ["atlas", "catalog", "practice"]) {
    $(id).hidden = v !== id;
    const b = $("view-" + id);
    if (b) {
      b.classList.toggle("active", v === id);
      b.setAttribute("aria-pressed", String(v === id));
    }
  }
  if (v === "atlas") {
    resize();
    queue();
  }
  if (v === "catalog") renderGrid();
  if (v === "practice") renderQuiz();
  $("layer").disabled = v === "practice";
  document.dispatchEvent(new CustomEvent("atlas-view", { detail: v }));
  OpticalAtlasHooks.emit("view:change", { view: v });
}

function renderQuiz() {
  const box = $("quiz");
  box.replaceChildren();
  if (!D.practice.length) {
    box.append(el("h2", "No practice questions in this edition."));
    return;
  }
  if (quizDone) {
    box.append(
      withSeal(el("p", "SESSION COMPLETE", "eyebrow")),
      el("h2", correct + " of " + qcount + " correct"),
      button("Start again", () => {
        qi = correct = qcount = 0;
        answered = quizDone = false;
        renderQuiz();
        $("quiz").querySelector(".options button")?.focus();
      })
    );
    return;
  }
  const q = D.practice[qi];
  box.append(withSeal(el("p", "Question " + (qi + 1) + " / " + D.practice.length, "eyebrow")), el("h2", q.prompt));
  const o = el("div", null, "options");
  const feedback = el("p", "", "answer");
  feedback.setAttribute("role", "status");
  const next = button(qi === D.practice.length - 1 ? "See score" : "Next question", () => {
    if (qi === D.practice.length - 1) quizDone = true;
    else qi++;
    answered = false;
    renderQuiz();
    $("quiz").querySelector("button")?.focus();
  });
  next.hidden = !answered;
  q.choices.forEach((s, i) =>
    o.append(
      button(s, () => {
        if (answered) return;
        answered = true;
        qcount++;
        if (i === q.answer) correct++;
        feedback.textContent =
          (i === q.answer ? "Correct. " : "Not quite. Correct answer: " + q.choices[q.answer] + ". ") + q.explanation;
        for (const c of o.children) c.setAttribute("aria-disabled", "true");
        o.children[q.answer].classList.add("active");
        next.hidden = false;
        announce(feedback.textContent);
        OpticalAtlasHooks.dispatchAction("practice_answer", "quiz-" + qi, { correct: i === q.answer });
      })
    )
  );
  if (answered) {
    feedback.textContent = "Correct answer: " + q.choices[q.answer] + ". " + q.explanation;
    for (const c of o.children) c.setAttribute("aria-disabled", "true");
    o.children[q.answer].classList.add("active");
  }
  box.append(o, feedback, next);
}

function isReduced() {
  return reduced || prefs.matches;
}

function settings() {
  document.body.dataset.theme = theme;
  document.body.classList.toggle("reduced", isReduced());
  $("palette").value = theme;
  $("optics").checked = live;
  $("motion").checked = reduced;
  $("engine").textContent =
    live && !isReduced() && gpu && !opticalFailed
      ? "WebGL2 optics"
      : isReduced()
        ? "Reduced motion"
        : "Static optics";
  if (!live || isReduced()) opt.hidden = true;
  else if (gpu && !opticalFailed) opt.hidden = false;
  save();
  queue();
}

// Initialize view tabs (adapts cleanly when practice is empty)
const showGlobe = D.capabilities?.globe !== false;
const viewDefs = [
  ...(showGlobe ? [["atlas", "Atlas"]] : []),
  ["catalog", "Index"],
  ...(D.practice.length ? [["practice", "Practice"]] : [])
];
for (const [id, label] of viewDefs) {
  const b = button(label, () => setView(id));
  b.id = "view-" + id;
  b.dataset.glass = "";
  $("views").append(b);
}

$("layer").append(optn("all", "All entries"), ...D.groups.map(x => optn(x.id, x.label)));
$("layer").addEventListener("change", e => setLayer(e.target.value));

// Density switcher buttons
document.querySelectorAll(".density-btn").forEach(btn => {
  const active = btn.dataset.density === density;
  btn.classList.toggle("active", active);
  btn.setAttribute("aria-pressed", String(active));
  btn.addEventListener("click", () => {
    density = btn.dataset.density;
    document.querySelectorAll(".density-btn").forEach(other => {
      const on = other === btn;
      other.classList.toggle("active", on);
      other.setAttribute("aria-pressed", String(on));
    });
    save();
    renderGrid();
  });
});

$("palette").append(
  ...[
    ["aurora", "Aurora / cyan & violet"],
    ["abyss", "Abyss / sea glass"],
    ["arctic", "Arctic Bloom"],
    ["ocean", "Ocean Bubble"],
    ["violet", "Andromeda"]
  ].map(x => optn(...x))
);
$("palette").onchange = e => {
  theme = e.target.value;
  settings();
};
$("optics").onchange = e => {
  live = e.target.checked;
  if (live && !gpu && !opticalFailed) initGL();
  settings();
};
$("motion").onchange = e => {
  reduced = e.target.checked;
  if (!reduced && live && !gpu && !opticalFailed) initGL();
  settings();
};
prefs.addEventListener("change", () => {
  if (!isReduced() && live && !gpu && !opticalFailed) initGL();
  settings();
});

$("layerTag").onclick = () => {
  if ($("expanded").open) $("expanded").close();
  const head = $("detail").querySelector("h2");
  head.tabIndex = -1;
  requestAnimationFrame(() => head.focus());
};
$("filter").oninput = renderGrid;
$("onlyUnreviewed")?.addEventListener("change", renderGrid);
$("findInput").oninput = renderResults;
$("searchBtn").onclick = () => {
  if (document.querySelector("dialog[open]")) return;
  $("find").showModal();
  $("findInput").value = "";
  renderResults();
  $("findInput").focus();
};
$("findInput").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    const b = $("results").querySelector("button");
    if (b) b.click();
  }
});
$("settingsBtn").onclick = () => $("settings").showModal();
$("aboutBtn").onclick = () => $("about").showModal();
document.querySelectorAll("[data-close]").forEach(x => {
  if (x.closest("dialog").id !== "entryCard") x.onclick = () => x.closest("dialog").close();
});

document.addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("searchBtn").click();
  } else if (
    e.key === "/" &&
    !e.target.matches("input,textarea,select,[contenteditable]") &&
    !document.querySelector("dialog[open]")
  ) {
    e.preventDefault();
    $("searchBtn").click();
  }
});

document.addEventListener("pointermove", e => {
  const surface = e.target.closest?.("[data-glass]");
  if (surface && !isReduced()) {
    const r = surface.getBoundingClientRect();
    surface.style.setProperty("--hx", e.clientX - r.left + "px");
    surface.style.setProperty("--hy", e.clientY - r.top + "px");
  }
});

set("edition", D.edition || "Context artifact");
set("title", D.title);
set("kicker", D.kicker || "Interactive reference");
set("description", D.description);
set("foot", D.footer || "Optical Atlas · Portable edition");
set("aboutText", D.about || D.description);

for (const s of D.sources || []) {
  const li = el("li");
  const a = el("a", s.label);
  a.href = s.url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  li.append(a);
  $("sources").append(li);
}

/* ==========================================================================
   3D Fibonacci Data Sphere & WebGL2 Chromatic Lens Renderer
   ========================================================================== */

function position(e) {
  const i = D.entries.indexOf(e);
  const n = D.entries.length;
  const yn = 1 - (2 * (i + 0.5)) / n;
  const l = Math.sqrt(Math.max(0, 1 - yn * yn));
  const phi = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(phi) * l, yn, Math.sin(phi) * l];
}

const points = new Map(D.entries.map(e => [e.id, position(e)]));
const sphereGrid = [];
for (let j = -3; j <= 3; j++) {
  const p = (j * Math.PI) / 9;
  sphereGrid.push(
    Array.from({ length: 57 }, (_, i) => {
      const q = (i * Math.PI) / 28;
      return [Math.cos(p) * Math.cos(q), Math.sin(p), Math.cos(p) * Math.sin(q)];
    })
  );
}
for (let j = 0; j < 10; j++) {
  const q = (j * Math.PI) / 5;
  sphereGrid.push(
    Array.from({ length: 29 }, (_, i) => {
      const p = (i / 28 - 0.5) * Math.PI;
      return [Math.cos(p) * Math.cos(q), Math.sin(p), Math.cos(p) * Math.sin(q)];
    })
  );
}

const arcs = [];
{
  const used = new Set();
  for (const e of D.entries) {
    for (const id of e.links || []) {
      if (!points.has(id)) continue;
      const k = [e.id, id].sort().join("/");
      if (used.has(k)) continue;
      used.add(k);
      const p = points.get(e.id);
      const q = points.get(id);
      const dot = p.reduce((sum, v, i) => sum + v * q[i], 0);
      const angle = Math.acos(Math.max(-0.9999, Math.min(0.9999, dot)));
      const sa = Math.sin(angle) || 0.0001;
      const samples = Array.from({ length: 29 }, (_, idx) => {
        const u = idx / 28;
        const m = Math.sin((1 - u) * angle) / sa;
        const n = Math.sin(u * angle) / sa;
        const alt = 1 + 0.145 * Math.sin(Math.PI * u);
        return p.map((v, i) => (v * m + q[i] * n) * alt);
      });
      arcs.push({ a: e.id, b: id, key: k, samples });
    }
  }
}

function globeRadius() {
  return Math.min(w * 0.39, (h - 105) * 0.452) * zoom;
}

function proj(p) {
  const [x, y, z] = p;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const xx = x * c - z * s;
  const zz = x * s + z * c;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const yy = y * cp - zz * sp;
  const dz = y * sp + zz * cp;
  const d = 4.2;
  const r = globeRadius();
  const m = (r * Math.sqrt(d * d - 1)) / Math.max(2.9, d - dz);
  return [w / 2 + xx * m, h / 2 - yy * m, dz];
}

function target(id) {
  const [x, y, z] = points.get(id);
  return [Math.atan2(x, z), Math.asin(y)];
}

function centerOn(id) {
  [yaw, pitch] = target(id);
  camera = null;
}

function flyTo(id) {
  if (!points.has(id)) return;
  if (isReduced()) {
    centerOn(id);
    return;
  }
  const [y, p] = target(id);
  const delta = Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw));
  camera = { start: performance.now(), y: yaw, p: pitch, delta, dp: p - pitch };
}

function updateCamera(t) {
  if (camera) {
    const u = isReduced() ? 1 : clamp((t - camera.start) / 530, 0, 1);
    const ease = 1 - (1 - u) ** 3;
    yaw = camera.y + camera.delta * ease;
    pitch = camera.p + camera.dp * ease;
    if (u === 1) camera = null;
  } else if (labState.autorotate && !isReduced() && !drag) {
    yaw += 0.0035;
  }
}

function setupNodes() {
  const parent = $("nodes");
  parent.replaceChildren();
  nodes.clear();
  for (const e of current()) {
    const b = button(
      e.symbol,
      () => {
        if (longFired) {
          longFired = false;
          return;
        }
        if (!ignoreClick) {
          hidePeek();
          select(e.id, false, true);
          hit = performance.now();
        }
      },
      "entry-node"
    );
    b.setAttribute("aria-label", e.title);
    b.setAttribute("aria-pressed", String(e.id === selection));
    b.addEventListener("focus", () => {
      if (proj(points.get(e.id))[2] < 0.03) {
        centerOn(e.id);
        queue();
      }
    });
    enableNodePopup(b, e.id);
    nodes.set(e.id, b);
    parent.append(b);
  }
}

function resize() {
  const r = stage.getBoundingClientRect();
  if (!r.width || !r.height) return;
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  w = r.width;
  h = r.height;
  for (const c of [can, opt]) {
    const ww = Math.round(w * dpr);
    const hh = Math.round(h * dpr);
    if (c.width !== ww) c.width = ww;
    if (c.height !== hh) c.height = hh;
  }
  queue();
}
new ResizeObserver(resize).observe(stage);

function zoomBy(f) {
  zoom = clamp(zoom * f, 0.65, 1.65);
  queue();
}

$("minus").onclick = () => zoomBy(0.88);
$("plus").onclick = () => zoomBy(1.14);
$("home").onclick = () => {
  zoom = 1;
  flyTo(selection);
  queue();
};
$("left").onclick = () => {
  camera = null;
  yaw -= 0.3;
  queue();
};
$("right").onclick = () => {
  camera = null;
  yaw += 0.3;
  queue();
};

stage.addEventListener(
  "wheel",
  e => {
    if (e.ctrlKey || e.metaKey || e.target.closest("button")) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.001));
    }
  },
  { passive: false }
);

stage.addEventListener("pointerdown", e => {
  if (e.button !== 0 || e.target.closest("button")) return;
  ignoreClick = false;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
  hidePeek();
  camera = null;
  hit = performance.now();
  queue();
});

stage.addEventListener("pointermove", e => {
  const r = stage.getBoundingClientRect();
  pointer = [clamp((e.clientX - r.left) / w, 0, 1), clamp(1 - (e.clientY - r.top) / h, 0, 1)];
  hover = 1;
  if (drag?.id === e.pointerId) {
    if (!ignoreClick && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) {
      ignoreClick = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("grab");
    }
    if (ignoreClick) {
      yaw += (e.clientX - drag.x) * 0.009;
      pitch = clamp(pitch + (e.clientY - drag.y) * 0.009, -1.56, 1.56);
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
  }
  queue();
});

stage.addEventListener("pointerleave", () => {
  hover = 0;
  queue();
});

for (const evt of ["pointerup", "pointercancel", "lostpointercapture"]) {
  stage.addEventListener(evt, () => {
    drag = null;
    stage.classList.remove("grab");
    ignoreClick = false;
    queue();
  });
}

let pinch = 0;
const span = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
stage.addEventListener(
  "touchstart",
  e => {
    if (e.touches.length === 2) {
      pinch = span(e.touches);
      drag = null;
      stage.classList.remove("grab");
    }
  },
  { passive: true }
);
stage.addEventListener(
  "touchmove",
  e => {
    if (e.touches.length !== 2) return;
    e.preventDefault();
    const next = span(e.touches);
    if (pinch > 0 && next > 0) zoomBy(next / pinch);
    pinch = next;
  },
  { passive: false }
);
for (const type of ["touchend", "touchcancel"]) {
  stage.addEventListener(
    type,
    e => {
      if (e.touches.length < 2) {
        pinch = 0;
        hover = 0;
        queue();
      }
    },
    { passive: true }
  );
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) queue();
});
let inView = true;
new IntersectionObserver(([x]) => {
  inView = x.isIntersecting;
  if (inView) queue();
}).observe(stage);

function renderScene(t) {
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const skin = getComputedStyle(document.body);
  const a = skin.getPropertyValue("--a").trim() || "#22d3ee";
  const b = skin.getPropertyValue("--b").trim() || "#a478ff";
  const r = globeRadius();
  const cx = w / 2;
  const cy = h / 2;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#050b21");
  bg.addColorStop(0.56, "#090b22");
  bg.addColorStop(1, "#160928");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const sprinkle = ctx.createRadialGradient(cx * 0.48, cy * 0.66, 2, cx * 0.48, cy * 0.66, w * 0.64);
  sprinkle.addColorStop(0, a + "22");
  sprinkle.addColorStop(1, a + "00");
  ctx.fillStyle = sprinkle;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 115; i++) {
    ctx.fillStyle = i % 11 === 0 ? b + "99" : "#bad8ff36";
    const x = (((i * 7333 + 1049) % 10007) / 10007) * w;
    const y = (((i * i * 23 + 1093) % 10009) / 10009) * h;
    ctx.fillRect(x, y, i % 11 === 0 ? 1.7 : 1, i % 11 === 0 ? 1.7 : 1);
  }

  const aura = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.36);
  aura.addColorStop(0, b + "08");
  aura.addColorStop(0.33, b + "54");
  aura.addColorStop(0.52, a + "23");
  aura.addColorStop(1, a + "00");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  const material = ctx.createRadialGradient(cx - r * 0.24, cy - r * 0.28, r * 0.07, cx, cy, r * 1.04);
  material.addColorStop(0, "#193259");
  material.addColorStop(0.62, "#102345");
  material.addColorStop(0.89, "#141539");
  material.addColorStop(1, b + "82");
  ctx.fillStyle = material;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, a + "ca");
  rim.addColorStop(0.46, b + "84");
  rim.addColorStop(1, b + "ed");
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  function visibleSegments(coords, behind, front, wt) {
    ctx.lineWidth = wt;
    for (const lit of [false, true]) {
      ctx.beginPath();
      ctx.strokeStyle = lit ? front : behind;
      let run = false;
      for (let i = 1; i < coords.length; i++) {
        const from = coords[i - 1];
        const to = coords[i];
        if (((from[2] + to[2]) * 0.5 > 0.23) !== lit) {
          run = false;
          continue;
        }
        if (!run) ctx.moveTo(from[0], from[1]);
        ctx.lineTo(to[0], to[1]);
        run = true;
      }
      ctx.stroke();
    }
  }

  if (labState.gridlines) {
    for (const line of sphereGrid) visibleSegments(line.map(proj), b + "12", a + "42", 0.72);
    const sweep = isReduced() ? 0 : Math.sin(t / 5100) * 0.08;
    const belt = [];
    for (let i = 0; i <= 72; i++) {
      const q = (i * Math.PI) / 36;
      belt.push(proj([Math.cos(q) * 1.07, sweep + Math.sin(q) * 0.18, Math.sin(q) * 1.04]));
    }
    visibleSegments(belt, b + "18", b + "67", 0.9);
  }

  const ids = new Set(current().map(e => e.id));
  const neighbors = new Set(nodeLinks(selection));
  const brightness = labState.bloom / 100;

  for (const e of arcs) {
    if (!ids.has(e.a) || !ids.has(e.b)) continue;
    const traced = pathEdges.has(e.key);
    const active = traced || e.a === selection || e.b === selection;
    const coords = e.samples.map(proj);
    if (active && brightness > 0) {
      ctx.shadowBlur = 10 + 20 * brightness;
      ctx.shadowColor = traced ? b : a;
    }
    visibleSegments(
      coords,
      active ? (traced ? b + "4c" : a + "3f") : b + "17",
      active ? (traced ? b + "ef" : a + "e8") : b + "59",
      active ? 2.1 : 0.87
    );
    ctx.shadowBlur = 0;

    if (active && !isReduced() && labState.signals) {
      const period = 2750 - labState.signals * 18;
      const t0 = Math.max(t - selectedAt, 0);
      const o = ((t0 / period + (e.key.length % 7) * 0.07) % 1) * (coords.length - 1);
      const i = Math.floor(o);
      const q = o - i;
      const c1 = coords[i];
      const c2 = coords[i + 1];
      if (c1 && c2 && (c1[2] + c2[2]) * 0.5 > 0.05) {
        const x = c1[0] + (c2[0] - c1[0]) * q;
        const y = c1[1] + (c2[1] - c1[1]) * q;
        ctx.fillStyle = "#edfcff";
        ctx.shadowBlur = 13 + 16 * brightness;
        ctx.shadowColor = traced ? b : a;
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }

  for (const [id, btn] of nodes) {
    const [x, y, z] = proj(points.get(id));
    const related = neighbors.has(id) || pathIds.includes(id);
    const chosen = id === selection;
    let shown = (z > 0.14 || (chosen && z > -0.42)) && x > 24 && x < w - 24 && y > 58 && y < h - 77;
    if (!shown && btn === document.activeElement) shown = true;
    btn.hidden = !shown;
    btn.style.left = clamp(x, 24, w - 24) + "px";
    btn.style.top = clamp(y, 58, h - 77) + "px";
    btn.style.zIndex = chosen ? 5 : related ? 3 : 1;
    btn.classList.toggle("related", !chosen && related);
    btn.classList.toggle("unrelated", !chosen && !related);
    if (!shown && z > -0.32) {
      ctx.fillStyle = related ? a + "b7" : b + "7b";
      ctx.beginPath();
      ctx.arc(x, y, related ? 2.5 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  renderNodeRibbon();
}

const vs = "#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=(p+1.0)*0.5;gl_Position=vec4(p,0,1);}";
const fs = `#version 300 es
precision highp float;
in vec2 uv;out vec4 color;
uniform sampler2D scene;uniform vec2 pointer,resolution;
uniform float hover,clock,age,dispersion,radius,bloom;
vec3 readScene(vec2 p){return texture(scene,clamp(p,0.0,1.0)).rgb;}
void main(){
  vec2 scale=vec2(resolution.x/max(resolution.y,1.0),1.);
  vec2 d=(uv-pointer)*scale;float r=length(d);
  vec2 normal=d/max(r,.001);
  float bevel=smoothstep(.10,.157,r)*(1.-smoothstep(.155,.172,r));
  float glass=1.-smoothstep(.14,.173,r);
  float t=clamp(age,0.,1.4), wave=exp(-pow((r-t*.37)/.023,2.))*exp(-t*2.7)*step(.0,age);
  vec2 offset=normal/scale*(glass*.014+bevel*.022-wave*.023)*hover;
  vec2 split=normal/scale*(.001+bevel*.011)*hover*dispersion;
  vec3 base=readScene(uv);
  vec2 orbital=(uv-.5)*scale/max(radius,.001);
  vec3 eye=vec3(0.,0.,4.2);
  vec3 ray=normalize(vec3(orbital/sqrt(4.2*4.2-1.),-1.));
  float rr=dot(eye,ray);
  float disc=rr*rr-dot(eye,eye)+1.;
  vec3 beam=vec3(0.);
  if(disc>0.){
    vec3 sphereN=normalize(eye+(-rr-sqrt(disc))*ray);
    float fresnel=pow(1.-max(0.,dot(sphereN,-ray)),3.);
    float cyan=smoothstep(-.45,.7,dot(sphereN,vec3(-.75,.56,.24)));
    beam=mix(vec3(.58,.30,1.),vec3(.12,.75,.92),cyan)*fresnel*(.06+.16*bloom);
  }
  vec3 bent=vec3(readScene(uv-offset-split).r,readScene(uv-offset).g,readScene(uv-offset+split).b);
  float ribs=.5+.5*sin(d.x*83.+sin(d.y*49.+clock*1.65)*2.+clock*.85);
  float rim=bevel*(.35+.65*abs(dot(normal,normalize(vec2(-.6,.8)))));
  color=vec4(beam+mix(base,bent,hover*clamp(glass+bevel+wave,0.,1.))+mix(vec3(.12,.84,1.),vec3(.62,.27,1.),.5+.5*normal.x)*(rim*.26+glass*ribs*.048+wave*.19)*hover,1.);
}`;

function initGL() {
  try {
    gl = opt.getContext("webgl2", { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: false });
    if (!gl) throw Error("WebGL2 unavailable");
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    };
    const program = gl.createProgram();
    gl.attachShader(program, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(program, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gpu = {
      tex,
      u: Object.fromEntries(
        ["pointer", "resolution", "hover", "clock", "age", "dispersion", "radius", "bloom"].map(k => [
          k,
          gl.getUniformLocation(program, k)
        ])
      )
    };
  } catch {
    opticalFailed = true;
    gpu = null;
    opt.hidden = true;
  }
}

function renderLens(t) {
  if (!gpu || opticalFailed || !live || isReduced()) {
    opt.hidden = true;
    return;
  }
  opt.hidden = false;
  gl.viewport(0, 0, opt.width, opt.height);
  gl.bindTexture(gl.TEXTURE_2D, gpu.tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, can);
  const u = gpu.u;
  gl.uniform2fv(u.pointer, pointer);
  gl.uniform2f(u.resolution, w, h);
  gl.uniform1f(u.hover, hover);
  gl.uniform1f(u.clock, t / 1000);
  gl.uniform1f(u.age, (t - hit) / 1000);
  gl.uniform1f(u.dispersion, labState.dispersion / 70);
  gl.uniform1f(u.radius, globeRadius() / h);
  gl.uniform1f(u.bloom, labState.bloom / 100);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

opt.addEventListener("webglcontextlost", e => {
  e.preventDefault();
  opticalFailed = true;
  settings();
});
opt.addEventListener("webglcontextrestored", () => {
  opticalFailed = false;
  gpu = null;
  if (live && !isReduced()) initGL();
  settings();
});

function queue() {
  dirty = true;
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
}

function tick(t) {
  frame = 0;
  if (view !== "atlas" || !w || !h || !inView || document.hidden) return;
  if (t - last < 32 && !dirty) {
    frame = requestAnimationFrame(tick);
    return;
  }
  last = t;
  dirty = false;
  updateCamera(t);
  renderScene(t);
  renderLens(t);
  if (
    !isReduced() &&
    (camera ||
      labState.autorotate ||
      (live && hover && gpu && !opticalFailed) ||
      (labState.signals && (nodeLinks(selection).length || pathIds.length)))
  ) {
    frame = requestAnimationFrame(tick);
  }
}

/* NETWORK_MODULE */
/* CARDS_MODULE */
/* TETHERS_MODULE */

if (live && !isReduced()) initGL();
settings();
applyStaticSeals();
renderGroupPills();
setupNodes();
centerOn(selection);
initNetwork();
initCards();
initTethers();
OpticalAtlasHooks.initHostWorkbench();
progress();
renderDetail();
const initialView = !showGlobe ? "catalog" : D.defaultView || "atlas";
setView(initialView);
