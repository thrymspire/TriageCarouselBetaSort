/* ==========================================================================
   Optical Atlas — Field Cards, Hover Previews, Quick Menus & Study Deck
   ========================================================================== */

let peekTimer;
let peekAnchor = null;
let menuAnchor = null;
let cardId = "";
let cardOrigin = null;
let studyIds = [];
let studyIndex = 0;
let studyBack = false;
let pressTimer = null;
let longFired = false;
let holdStart = null;

const popupSupported = typeof $("quickMenu").showPopover === "function";

function pulseWave(targetBtn) {
  if (!targetBtn || isReduced()) return;
  const wave = el("span", null, "optical-wave");
  wave.setAttribute("aria-hidden", "true");
  targetBtn.append(wave);
  setTimeout(() => wave.remove(), 480);
}

function popupPosition(node, anchor, preferAbove = false) {
  const r = anchor.getBoundingClientRect();
  const pad = 10;
  const ww = window.innerWidth;
  const hh = window.innerHeight;
  const h = node.offsetHeight;
  const w = node.offsetWidth;
  const right = r.left + w <= ww - pad ? r.left : r.right - w;
  const below = r.bottom + 9;
  const above = r.top - h - 9;
  node.style.left = clamp(right, pad, Math.max(pad, ww - pad - w)) + "px";
  node.style.top = clamp((preferAbove && above >= pad) || below + h > hh - pad ? above : below, pad, Math.max(pad, hh - pad - h)) + "px";
}

function hidePeek() {
  clearTimeout(peekTimer);
  $("nodePeek").hidden = true;
  hidePopupThread($("nodePeek"));
  if (peekAnchor) {
    peekAnchor.removeAttribute("aria-describedby");
    peekAnchor = null;
  }
}

function schedulePeek(id, anchor, delay = 300) {
  hidePeek();
  if (!$("quickMenu").hidden || document.querySelector("dialog[open]")) return;
  peekTimer = setTimeout(() => {
    if (!anchor.isConnected || anchor.hidden || drag) return;
    const e = byId.get(id);
    const p = $("nodePeek");
    const label = el("div", null, "peek-lockup");
    label.append(atlasSeal(), el("span", e.symbol, "peek-symbol"), el("strong", e.title));
    p.replaceChildren(
      label,
      el("p", e.summary),
      el("small", nodeLinks(id).length + " linked entries · open ••• for actions")
    );
    p.hidden = false;
    peekAnchor = anchor;
    anchor.setAttribute("aria-describedby", p.id);
    popupPosition(p, anchor, true);
    showPopupThread(anchor, p);
  }, delay);
}

function closeMenu(restore = false) {
  const p = $("quickMenu");
  const old = menuAnchor;
  if (popupSupported && p.matches(":popover-open")) p.hidePopover();
  p.hidden = true;
  p.classList.remove("shown");
  hidePopupThread(p);
  if (old) old.setAttribute("aria-expanded", "false");
  menuAnchor = null;
  if (restore && old?.isConnected && !old.hidden) old.focus();
}

function toggleSaved(id) {
  const e = byId.get(id);
  const nowSaved = !bookmarks.has(id);
  nowSaved ? bookmarks.add(id) : bookmarks.delete(id);
  save();
  if (view === "atlas") renderDetail();
  if (view === "catalog") renderGrid();
  toast(nowSaved ? e.title + " saved" : e.title + " removed from saved");
  logEvent((nowSaved ? "Saved " : "Removed bookmark ") + e.title);
  OpticalAtlasHooks.dispatchAction("bookmark", id, { saved: nowSaved });
}

function toggleReviewed(id) {
  const e = byId.get(id);
  const nowReviewed = !reviewed.has(id);
  nowReviewed ? reviewed.add(id) : reviewed.delete(id);
  save();
  progress();
  if (view === "atlas") renderDetail();
  if (view === "catalog") renderGrid();
  toast(nowReviewed ? e.title + " reviewed" : e.title + " marked unreviewed");
  logEvent((nowReviewed ? "Reviewed " : "Unmarked ") + e.title);
  OpticalAtlasHooks.dispatchAction("review", id, { reviewed: nowReviewed });
}

function jumpTo(id) {
  select(id, true, true);
  const head = $("detail").querySelector("h2");
  head.tabIndex = -1;
  requestAnimationFrame(() => head.focus());
}

function runRelatedDialog(id, target) {
  const to = nodeLinks(id)[0] || D.entries.find(x => x.id !== id)?.id || id;
  if (target === "trace") {
    $("traceFrom").value = id;
    $("traceTo").value = to;
    set("traceError", "");
    $("trace").showModal();
  } else {
    $("compareA").value = id;
    $("compareB").value = to;
    showCompare();
    $("compare").showModal();
  }
}

function menuAction(label, fn) {
  const b = button(label, () => {
    const origin = menuAnchor;
    closeMenu();
    fn(origin);
  });
  b.setAttribute("role", "menuitem");
  b.tabIndex = -1;
  return b;
}

function openMenu(id, anchor) {
  if (!byId.has(id)) return;
  if (menuAnchor === anchor && !$("quickMenu").hidden) {
    closeMenu(true);
    return;
  }
  hidePeek();
  closeMenu();
  const e = byId.get(id);
  const p = $("quickMenu");
  (anchor.closest("dialog[open]") || document.body).append(p);
  p.replaceChildren(
    withSeal(el("p", e.title, "menu-title")),
    menuAction("Open spotlight card", origin => openCard(id, origin)),
    ...(showGlobe
      ? [
          menuAction("Center on globe", () => {
            const c = $("entryCard");
            if (c.open) c.close("globe");
            jumpTo(id);
          })
        ]
      : []),
    menuAction(bookmarks.has(id) ? "Remove bookmark" : "Save entry", origin => {
      const label = origin?.getAttribute("aria-label");
      toggleSaved(id);
      returnOrigin(origin, id, label);
    }),
    menuAction(reviewed.has(id) ? "Mark unreviewed" : "Mark reviewed", origin => {
      const label = origin?.getAttribute("aria-label");
      toggleReviewed(id);
      returnOrigin(origin, id, label);
    })
  );
  if (nodeLinks(id).length) p.append(menuAction("Trace from here", () => runRelatedDialog(id, "trace")));
  if (D.entries.length > 1) p.append(menuAction("Compare this entry", () => runRelatedDialog(id, "compare")));

  for (const act of OpticalAtlasHooks.getActions("card", e)) {
    p.append(menuAction(act.label, () => act.onClick(e, { toast, select, openCard })));
  }

  menuAnchor = anchor;
  anchor.setAttribute("aria-expanded", "true");
  p.hidden = false;
  if (popupSupported) p.showPopover();
  else p.classList.add("shown");
  popupPosition(p, anchor);
  p.querySelector("[role=menuitem]")?.focus({ preventScroll: true });
  showPopupThread(originNode(anchor, id), p);
}

function returnOrigin(origin, id, label) {
  const candidate = origin?.isConnected
    ? origin
    : label
      ? [...document.querySelectorAll("[aria-label]")].find(e => e.getAttribute("aria-label") === label && !e.hidden)
      : null;
  if (candidate?.isConnected) candidate.focus({ preventScroll: true });
  else if (view === "catalog") $("filter").focus();
}

function enableNodePopup(b, id) {
  b.setAttribute("aria-haspopup", "menu");
  b.setAttribute("aria-expanded", "false");
  b.addEventListener("pointerenter", e => {
    if (e.pointerType === "mouse") schedulePeek(id, b);
  });
  b.addEventListener("pointerleave", hidePeek);
  b.addEventListener("focus", () => schedulePeek(id, b, 480));
  b.addEventListener("blur", hidePeek);
  b.addEventListener("contextmenu", e => {
    e.preventDefault();
    if (!longFired) openMenu(id, b);
  });
  b.addEventListener("keydown", e => {
    if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
      e.preventDefault();
      openMenu(id, b);
    }
  });
  b.addEventListener("pointerdown", e => {
    longFired = false;
    if (e.pointerType !== "touch") return;
    holdStart = [e.clientX, e.clientY];
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      longFired = true;
      openMenu(id, b);
    }, 520);
  });
  b.addEventListener("pointermove", e => {
    if (holdStart && Math.hypot(e.clientX - holdStart[0], e.clientY - holdStart[1]) > 10) clearTimeout(pressTimer);
  });
  for (const x of ["pointerup", "pointercancel", "pointerleave"]) {
    b.addEventListener(x, () => {
      clearTimeout(pressTimer);
      holdStart = null;
    });
  }
}

function catalogTile(e) {
  const article = el("article", null, "catalog-tile");
  const top = el("div", null, "tile-top");
  const meta = el("span", names.get(e.group), "tile-kind");
  top.append(withSeal(meta));
  article.append(top);

  const card = button("", () => openCard(e.id, card), "tile-open");
  card.setAttribute("aria-label", "Open card for " + e.title);
  const sym = el("b", e.symbol, "tile-sigil");
  const title = el("strong", e.title);
  const summary = el("span", e.summary, "tile-copy");
  card.append(sym, title, summary);
  const badges = renderEntryBadges(e);
  if (badges && density !== "compact") card.append(badges);
  article.append(card);

  const flags = el(
    "small",
    [bookmarks.has(e.id) ? "★ Saved" : "", reviewed.has(e.id) ? "✓ Reviewed" : "", nodeLinks(e.id).length + " links"]
      .filter(Boolean)
      .join(" · "),
    "tile-flags"
  );
  article.append(flags);

  const rail = el("div", null, "tile-ribbon action-ribbon");
  rail.setAttribute("role", "group");
  rail.setAttribute("aria-label", e.title + " ribbon");

  const label = "Bookmark " + e.title;
  const saveAction = ribbonButton(bookmarks.has(e.id) ? "★" : "☆", label, () => {
    pulseWave(saveAction);
    toggleSaved(e.id);
    returnOrigin(saveAction, e.id, label);
  });
  saveAction.setAttribute("aria-pressed", String(bookmarks.has(e.id)));

  const reviewedLabel = "Review " + e.title;
  const reviewAction = ribbonButton(reviewed.has(e.id) ? "✓" : "◉", reviewedLabel, () => {
    pulseWave(reviewAction);
    toggleReviewed(e.id);
    returnOrigin(reviewAction, e.id, reviewedLabel);
  });
  reviewAction.setAttribute("aria-pressed", String(reviewed.has(e.id)));

  const menu = ribbonButton("•••", "Actions for " + e.title, () => {
    pulseWave(menu);
    openMenu(e.id, menu);
  }, "tile-menu");
  menu.setAttribute("aria-haspopup", "menu");
  menu.setAttribute("aria-expanded", "false");

  rail.append(saveAction, reviewAction, menu);
  article.append(rail);

  // Tactile 3D tilt + pointer specular highlight
  article.addEventListener("pointermove", ev => {
    if (isReduced() || ev.pointerType !== "mouse") return;
    const r = article.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width;
    const y = (ev.clientY - r.top) / r.height;
    article.style.setProperty("--px", x * 100 + "%");
    article.style.setProperty("--py", y * 100 + "%");
    article.style.setProperty("--rx", (0.5 - y) * 6.5 + "deg");
    article.style.setProperty("--ry", (x - 0.5) * 6.5 + "deg");
  });
  article.addEventListener("pointerleave", () => {
    article.style.removeProperty("--rx");
    article.style.removeProperty("--ry");
  });
  return article;
}

function openCard(id, origin) {
  if (!byId.has(id)) return;
  const d = $("entryCard");
  const opening = !d.open;
  if (opening) {
    cardOrigin = origin || document.activeElement;
    d.returnValue = "";
    d.showModal();
  }
  cardId = id;
  paintCard();
  d.querySelector("[data-close]")?.focus({ preventScroll: true });
  const source = originNode(cardOrigin, id);
  OpticalAtlasHooks.emit("card:open", { entry: byId.get(id), opening });
  if (opening) {
    popupTargetPosition(d, source);
    showPopupThread(source, d);
    animateCard(true, source);
    triggerRibbonBounce("in");
  } else {
    showPopupThread(source, d);
    triggerRibbonBounce("in");
    threadRefresh();
  }
}

function paintCard() {
  const e = byId.get(cardId);
  const head = $("cardHero");
  const body = $("cardBody");
  const act = $("cardActions");
  const cat = names.get(e.group);
  const state = [
    bookmarks.has(e.id) ? "Saved" : "",
    reviewed.has(e.id) ? "Reviewed" : "",
    nodeLinks(e.id).length + " related"
  ]
    .filter(Boolean)
    .join(" · ");

  head.replaceChildren(
    withSeal(el("p", cat, "eyebrow")),
    el("span", e.symbol, "hero-sigil"),
    el("h2", e.title),
    el("p", state, "hero-state")
  );
  document.dispatchEvent(new CustomEvent("atlas-spotlight", { detail: { cat, title: e.title, symbol: e.symbol, state } }));

  body.replaceChildren(el("p", e.summary, "card-definition"));
  if (e.subtitle) body.prepend(el("p", e.subtitle, "card-subtitle"));
  if (e.meta) body.append(el("p", e.meta, "muted"));

  const badges = renderEntryBadges(e);
  if (badges) body.append(badges);

  renderEntryRichBlocks(e, body);

  if (e.example) {
    const d = el("details", null, "card-expand");
    d.append(el("summary", "See an example"), el("p", e.example));
    body.append(d);
  }

  // Render any custom domain sections registered via OpticalAtlasHooks
  for (const renderer of OpticalAtlasHooks.getCardSections()) {
    try {
      const customNode = renderer(e, { el, button, withSeal, toast, openCard });
      if (customNode) {
        const slot = el("div", null, "card-custom-slot");
        slot.append(customNode);
        body.append(slot);
      }
    } catch (err) {
      console.warn("[OpticalAtlasHooks] card section renderer error", err);
    }
  }

  const linked = nodeLinks(e.id);
  if (linked.length) {
    body.append(el("p", "CONNECTED CARDS", "eyebrow"));
    const list = el("div", null, "links");
    for (const id of linked) list.append(button(byId.get(id).title, () => openCard(id)));
    body.append(list);
  }

  // Build suspended action ribbon pills with stagger indices (--i)
  const ribbonButtons = [];

  const savedBtn = button(bookmarks.has(e.id) ? "Saved ★" : "Save entry", () => {
    pulseWave(savedBtn);
    toggleSaved(e.id);
    paintCard();
    $("cardSave")?.focus();
  });
  savedBtn.id = "cardSave";
  savedBtn.setAttribute("aria-pressed", String(bookmarks.has(e.id)));
  ribbonButtons.push(savedBtn);

  const reviewBtn = button(reviewed.has(e.id) ? "Reviewed ✓" : "Mark reviewed", () => {
    pulseWave(reviewBtn);
    toggleReviewed(e.id);
    paintCard();
    $("cardReview")?.focus();
  });
  reviewBtn.id = "cardReview";
  reviewBtn.setAttribute("aria-pressed", String(reviewed.has(e.id)));
  ribbonButtons.push(reviewBtn);

  if (showGlobe) {
    const center = button("Center on globe", () => {
      pulseWave(center);
      closeEntryMotion("globe");
      if (!closingCard) jumpTo(e.id);
      else $("entryCard").addEventListener("close", () => jumpTo(e.id), { once: true });
    });
    ribbonButtons.push(center);
  }

  // Domain-supplied per-entry actions or registered hook actions
  for (const extra of [...(e.actions || []), ...OpticalAtlasHooks.getActions("card", e)]) {
    const customBtn = button(extra.label, () => {
      pulseWave(customBtn);
      if (typeof extra.onClick === "function") {
        extra.onClick(e, { toast, select, openCard });
      } else {
        OpticalAtlasHooks.dispatchAction(extra.id || "custom", e.id, { label: extra.label });
        toast(extra.label + " dispatched");
      }
    });
    ribbonButtons.push(customBtn);
  }

  const quick = button("•••", () => {
    pulseWave(quick);
    openMenu(e.id, quick);
  });
  quick.setAttribute("aria-label", "More card actions");
  quick.setAttribute("aria-haspopup", "menu");
  quick.setAttribute("aria-expanded", "false");
  ribbonButtons.push(quick);

  ribbonButtons.forEach((btn, idx) => btn.style.setProperty("--i", String(idx)));
  act.replaceChildren(...ribbonButtons);
}

function paintDeck() {
  const e = byId.get(studyIds[studyIndex]);
  const box = $("deckDraw");
  if (!e) return;
  set("deckCount", "Card " + (studyIndex + 1) + " of " + studyIds.length + " · " + names.get(e.group));
  const existing = box.firstElementChild;
  const hadFocus = existing === document.activeElement;
  const card = button(
    "",
    () => {
      studyBack = !studyBack;
      paintDeck();
      set("deckStatus", studyBack ? e.summary : "Front of card");
    },
    "study-card"
  );
  card.setAttribute("aria-label", studyBack ? "Hide answer for " + e.title : "Reveal answer for " + e.title);
  card.setAttribute("aria-expanded", String(studyBack));
  card.dataset.side = studyBack ? "back" : "front";
  const answer = el("span", studyBack ? e.summary : "Tap to reveal the definition", "study-answer");
  answer.id = "study-answer";
  card.setAttribute("aria-describedby", "study-answer");
  card.append(atlasSeal(), el("span", e.symbol, "hero-sigil"), el("strong", e.title), answer);
  if (studyBack && e.example) card.append(el("small", e.example));
  box.replaceChildren(card);
  if (hadFocus) card.focus({ preventScroll: true });
  $("previousCard").disabled = studyIndex === 0;
  $("nextCard").disabled = studyIndex === studyIds.length - 1;
  $("shuffleCards").disabled = studyIds.length < 2;
  set("deckReview", reviewed.has(e.id) ? "Reviewed ✓" : "Mark reviewed");
  $("deckReview").setAttribute("aria-pressed", String(reviewed.has(e.id)));
}

function stepDeck(delta) {
  studyIndex = clamp(studyIndex + delta, 0, studyIds.length - 1);
  studyBack = false;
  paintDeck();
  set("deckStatus", $("deckCount").textContent);
}

function initCards() {
  const menu = $("quickMenu");
  $("atlasActions").onclick = () => openMenu(selection, $("atlasActions"));
  $("entryCard").addEventListener("close", () => {
    closeMenu();
    OpticalAtlasHooks.emit("card:close", { entryId: cardId });
    if ($("entryCard").returnValue !== "globe") {
      returnOrigin(cardOrigin, cardId, cardOrigin?.getAttribute("aria-label"));
    }
    cardOrigin = null;
  });

  // Pointer specular highlight on fallback card hero
  $("cardHero").addEventListener("pointermove", ev => {
    if (isReduced() || ev.pointerType !== "mouse") return;
    const r = $("cardHero").getBoundingClientRect();
    $("cardHero").style.setProperty("--px", ((ev.clientX - r.left) / r.width) * 100 + "%");
    $("cardHero").style.setProperty("--py", ((ev.clientY - r.top) / r.height) * 100 + "%");
  });

  menu.addEventListener("toggle", e => {
    if (e.newState === "closed" && !menu.hidden && (!popupSupported || !menu.matches(":popover-open"))) closeMenu();
  });

  menu.addEventListener("keydown", e => {
    const items = [...menu.querySelectorAll("[role=menuitem]")];
    const i = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
      return;
    }
    if (e.key === "Tab") {
      closeMenu(true);
      return;
    }
    const n =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? items.length - 1
          : e.key === "ArrowDown"
            ? (i + 1) % items.length
            : e.key === "ArrowUp"
              ? (i - 1 + items.length) % items.length
              : null;
    if (n !== null) {
      e.preventDefault();
      items[n].focus();
    }
  });

  document.addEventListener(
    "pointerdown",
    e => {
      if (!popupSupported && !menu.hidden && !menu.contains(e.target) && e.target !== menuAnchor) closeMenu();
      if (!e.target.closest(".entry-node")) hidePeek();
    },
    { capture: true }
  );

  window.addEventListener("resize", () => {
    hidePeek();
    if (menuAnchor && menuAnchor.isConnected && !menu.hidden) {
      popupPosition(menu, menuAnchor);
      threadRefresh();
    }
  });

  document.addEventListener(
    "scroll",
    e => {
      hidePeek();
      if (!menuAnchor || menu.hidden || menu.contains(e.target)) return;
      const r = menuAnchor.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight || !menuAnchor.isConnected) closeMenu();
      else {
        popupPosition(menu, menuAnchor);
        threadRefresh();
      }
    },
    true
  );

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") hidePeek();
  });

  $("deckBtn").onclick = () => {
    studyIds = find($("filter").value, current())
      .filter(e => !$("onlySaved").checked || bookmarks.has(e.id))
      .map(e => e.id);
    if (!studyIds.length) {
      toast("No entries in this deck. Clear a filter first.");
      return;
    }
    studyIndex = 0;
    studyBack = false;
    paintDeck();
    $("studyDeck").showModal();
    $("deckDraw").querySelector("button")?.focus();
  };
  $("previousCard").onclick = () => stepDeck(-1);
  $("nextCard").onclick = () => stepDeck(1);
  $("deckReview").onclick = () => {
    toggleReviewed(studyIds[studyIndex]);
    paintDeck();
  };
  $("shuffleCards").onclick = () => {
    for (let i = studyIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [studyIds[i], studyIds[j]] = [studyIds[j], studyIds[i]];
    }
    studyIndex = 0;
    studyBack = false;
    paintDeck();
    set("deckStatus", "Cards shuffled");
  };
  $("studyDeck").addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      stepDeck(e.key === "ArrowRight" ? 1 : -1);
    }
  });
  $("studyDeck").addEventListener("close", () => $("deckBtn").focus());
}
