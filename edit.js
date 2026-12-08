// Inline edit mode, loaded only after unlocking with the admin password (see /admin).
// Click a text to edit it; changes save automatically ~1.5 s after the last edit ("Opslaan" forces it). They go to /api/save, which checks the password and commits apps.json.
(function () {
  const edits = new Map(); // "slug|field|lang" -> text

  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 16px);background:#1b1d21;border:2px solid #3ddc84;border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center;font-size:14px;box-shadow:0 6px 24px #0008";
  bar.innerHTML = `<b style="color:#3ddc84">✎ Bewerken</b><span id="ed-n" style="color:#9aa0a8">klik tekst · sleep blok · hoek = groter/kleiner</span>
    <select id="ed-sort" title="volgorde van de apps binnen een soort" style="background:#0c0d0f;color:#ddd;border:1px solid #333;border-radius:8px;padding:4px"><option value="az">A–Z</option><option value="new">Nieuwste eerst</option><option value="custom">Eigen volgorde (slepen)</option></select>
    <button id="ed-web" type="button">+ Web-app</button>
    <button id="ed-reset" type="button" title="alle blokken weer standaardgrootte en -volgorde">↺ Indeling</button>
    <label title="accentkleur" style="display:flex;align-items:center;gap:3px">🎨<input id="th-accent" type="color" style="width:26px;height:22px;padding:0;border:0;background:none"></label>
    <label title="achtergrond" style="display:flex;align-items:center;gap:3px">▢<input id="th-bg" type="color" style="width:26px;height:22px;padding:0;border:0;background:none"></label>
    <label title="kaartkleur" style="display:flex;align-items:center;gap:3px">▣<input id="th-card" type="color" style="width:26px;height:22px;padding:0;border:0;background:none"></label>
    <label title="tekstkleur" style="display:flex;align-items:center;gap:3px">A<input id="th-text" type="color" style="width:26px;height:22px;padding:0;border:0;background:none"></label>
    <button id="ed-save" type="button" style="background:#3ddc84;color:#0b2414;border:0;font-weight:700">Opslaan</button>
    <button id="ed-off" type="button">Uitloggen</button>`;
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(bar));
  const st = document.createElement("style");
  st.textContent = "[data-edit]{outline:1px dashed #3ddc8466;outline-offset:2px;border-radius:4px;min-width:40px;display:inline-block}[data-edit]:focus{outline:2px solid #3ddc84;background:#0c0d0f}.short[data-edit]{display:block}.short[data-edit]:empty:before{content:'+ korte uitleg';color:#555}.kw[data-edit]:empty:before{content:'+ kernwoorden';color:#555}"
    + ".bento .blk,.chips a{touch-action:none;cursor:grab}.blk.dragging{opacity:.55;outline:2px dashed #3ddc84;z-index:3}.bento{outline:1px dashed #3ddc8433;background-image:linear-gradient(#ffffff06 1px,transparent 1px)}"
    + ".rs{position:absolute;right:0;bottom:0;width:30px;height:30px;z-index:4;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3ddc84 50%);border-bottom-right-radius:16px}"
    + ".del{position:absolute;right:6px;bottom:6px;z-index:5;width:26px;height:26px;padding:0;border-radius:50%;border:0;background:#e5484d;color:#fff;font:700 15px/26px system-ui;cursor:pointer}.kill{position:absolute;right:38px;bottom:6px;z-index:5;width:26px;height:26px;padding:0;border-radius:50%;border:0;background:#2a2d33;font:13px/26px system-ui;cursor:pointer}.kill:hover{background:#e5484d}.blk.gone{opacity:.35;filter:grayscale(1)}.blk.gone .del{background:#3ddc84;color:#0b2414}"
    + ".blk.app.pinned .dl{right:76px}.gsel{position:absolute;left:6px;bottom:6px;z-index:5;max-width:calc(100% - 76px);font-size:11px;background:#0c0d0fdd;color:#ddd;border:1px solid #3ddc8466;border-radius:6px;padding:2px}.blk.grp.drop-on{outline:2px solid #3ddc84;border-radius:8px}"
    + ".chips a.drop-on{background:#3ddc84;color:#0b2414;transform:scale(1.15)}body.is-dragging{user-select:none;-webkit-user-select:none}";
  document.head.appendChild(st);

  window.EDIT = {
    decorate() {
      document.querySelectorAll(".bento .blk").forEach(b => {
        if (!b.querySelector(".rs")) { const h = document.createElement("span"); h.className = "rs"; h.title = "resize"; b.appendChild(h); }
        if (!b.querySelector(".del")) { const d = document.createElement("button"); d.type = "button"; d.className = "del"; b.appendChild(d); }
        b.querySelector(".del").textContent = b.classList.contains("gone") ? "↺" : "×";
        b.querySelector(".del").title = b.classList.contains("gone") ? "weer tonen" : "verbergen (terug te zetten)";
        if (!b.querySelector(".kill")) { const k = document.createElement("button"); k.type = "button"; k.className = "kill"; k.textContent = "🗑"; k.title = "definitief verwijderen"; b.appendChild(k); }
      });
      // category per app (tiles on the home page) + rename categories (chips/headings)
      const groups = window.META_GROUPS || [];
      document.querySelectorAll(".bento .blk.app[data-slug]").forEach(tile => {
        if (tile.querySelector(".gsel") || tile.classList.contains("pinned")) return;
        const slug = tile.dataset.slug;
        const curApp = (window.LAST_APPS || []).find(a => a.slug === slug) || {};
        const cur = curApp.group || "";
        const sel = document.createElement("select"); sel.className = "gsel"; sel.title = "soort (categorie)";
        sel.innerHTML = `<option value="">— soort —</option>` + groups.map(g => `<option value="${g.key}" ${g.key === cur ? "selected" : ""}>${esc(txt(g.name))}</option>`).join("") + `<option value="+">+ nieuwe soort…</option>`;
        sel.onclick = e => e.stopPropagation(); sel.onpointerdown = e => e.stopPropagation();
        sel.onchange = () => {
          let v = sel.value;
          if (v === "+") {
            const name = (prompt("Naam van de nieuwe soort") || "").trim();
            if (!name) { sel.value = cur; return; }
            v = slugify(name) || ("cat" + Date.now());
            edits.set("@" + v + "|name|" + lang, name);
            if (!groups.some(g => g.key === v)) window.META_GROUPS.push({ key: v, name: { [lang]: name } });
          }
          setGroup(slug, v);
        };
        tile.appendChild(sel);
      });
      document.querySelectorAll("[data-gedit]").forEach(el => {
        const key = el.dataset.gedit; if (!key || key === "_other") return;
        el.dataset.edit = "@" + key + "|name|" + lang;
      });
      document.querySelectorAll("[data-edit]").forEach(el => {
        el.contentEditable = "plaintext-only";
        if (edits.has(el.dataset.edit)) el.textContent = edits.get(el.dataset.edit);
        el.onclick = e => { e.preventDefault(); e.stopPropagation(); };
        el.oninput = () => { edits.set(el.dataset.edit, el.textContent.trim()); count(); };
        el.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); el.blur(); } };
      });
    }
  };
  // move an app to another type: saved, and the page redraws right away
  function setGroup(slug, v) {
    edits.set(slug + "|group", v);
    const a = (window.LAST_APPS || []).find(x => x.slug === slug); if (a) a.group = v || undefined;
    count(); if (window.draw) draw();
  }
  // ---- blocks: drag to reorder (snaps into the grid), drag the corner to resize, drop an app on a category chip to move it.
  // Pointer events, so mouse, touch and pen all work.
  document.addEventListener("dragstart", ev => ev.preventDefault());
  let drag = null, drag0 = null;
  const bento = () => document.querySelector(".bento");
  const cell = () => { const el = bento(), cs = getComputedStyle(el), cols = parseInt(cs.getPropertyValue("--cols")) || 6;
    return { cols, cw: (el.clientWidth - 10 * (cols - 1)) / cols + 10, rh: parseFloat(cs.gridAutoRows) + 10 }; };
  const span = el => { const m = /span min\((\d+)/.exec(el.style.gridColumn) || /span (\d+)/.exec(el.style.gridColumn);
    const r = /span (\d+)/.exec(el.style.gridRow); return [m ? +m[1] : 1, r ? +r[1] : 2]; };
  function saveLayout() {
    const blks = [...document.querySelectorAll(".bento .blk")];
    edits.set("!layout|order", JSON.stringify(blks.map(x => x.dataset.bid)));
    // dragging an app = own order from now on (the sort menu switches back to A–Z / newest)
    const L = window.LAYOUT = window.LAYOUT || {};
    L.order = blks.map(x => x.dataset.bid);
    if (drag0 === "block" && L.sort !== "custom") { L.sort = "custom"; edits.set("!layout|sort", "custom"); const so = document.getElementById("ed-sort"); if (so) so.value = "custom"; }
    const size = {}; blks.forEach(x => size[x.dataset.bid] = span(x));
    edits.set("!layout|size", JSON.stringify(size)); count();
  }
  document.addEventListener("pointerdown", ev => {
    if (ev.target.closest("[contenteditable]:focus, select, .del, .kill")) return;
    const rs = ev.target.closest(".rs");
    const item = rs ? rs.parentNode : ev.target.closest(".bento .blk, .chips a[data-gedit]");
    if (!item) return;
    drag = { item, home: [item.parentNode, item.nextSibling], x: ev.clientX, y: ev.clientY, on: false, start: item.classList.contains("blk") ? span(item) : null,
      kind: rs ? "resize" : item.classList.contains("blk") ? "block" : "chip" };
    if (rs) ev.preventDefault();
  });
  document.addEventListener("pointermove", ev => {
    if (!drag) return;
    if (!drag.on) {
      if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return;
      drag.on = true; drag.item.classList.add("dragging"); document.body.classList.add("is-dragging");
    }
    ev.preventDefault();
    if (drag.kind === "resize") {
      const c = cell(), w = Math.max(1, Math.min(c.cols, drag.start[0] + Math.round((ev.clientX - drag.x) / c.cw)));
      const h = Math.max(1, drag.start[1] + Math.round((ev.clientY - drag.y) / c.rh));
      drag.item.style.gridColumn = `span min(${w}, var(--cols))`; drag.item.style.gridRow = `span ${h}`;
      return;
    }
    drag.item.style.pointerEvents = "none";
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    drag.item.style.pointerEvents = "";
    document.querySelectorAll(".drop-on").forEach(x => x.classList.remove("drop-on"));
    const chip = under && under.closest(".chips a[data-gedit], .bento .blk.grp[data-grp]:not([data-grp=''])");
    drag.target = null;
    if (drag.kind === "block" && chip && chip !== drag.item && drag.item.dataset.slug) { chip.classList.add("drop-on"); drag.target = chip; return; }
    const other = under && under.closest(drag.kind === "block" ? ".bento .blk" : ".chips a[data-gedit]");
    if (other && other !== drag.item && other.parentNode === drag.item.parentNode) {
      const r = other.getBoundingClientRect();
      const before = drag.kind === "chip" || r.height < 2 * r.width ? ev.clientX < r.left + r.width / 2 : ev.clientY < r.top + r.height / 2;
      other.parentNode.insertBefore(drag.item, before ? other : other.nextSibling);
    }
  }, { passive: false });
  document.addEventListener("pointerup", () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.on) return;
    d.item.classList.remove("dragging"); document.body.classList.remove("is-dragging");
    document.querySelectorAll(".drop-on").forEach(x => x.classList.remove("drop-on"));
    document.addEventListener("click", x => { x.preventDefault(); x.stopPropagation(); }, { capture: true, once: true });
    if (d.kind === "block" && d.target) {
      d.home[0].insertBefore(d.item, d.home[1]); // dropped on a type chip or heading: the app moves to that type
      setGroup(d.item.dataset.slug, d.target.dataset.gedit || d.target.dataset.grp);
    } else if (d.kind === "chip") {
      edits.set("!order|groups", JSON.stringify([...document.querySelectorAll(".chips a[data-gedit]")].map(x => x.dataset.gedit).filter(k => k !== "_other")));
      count();
    } else { drag0 = d.kind === "block" && d.item.dataset.slug ? "block" : d.kind; saveLayout(); drag0 = null; }
  });

  document.addEventListener("DOMContentLoaded", () => {
    const cs = getComputedStyle(document.documentElement), site = "gen";
    const so = document.getElementById("ed-sort");
    if (so) { so.value = (window.LAYOUT || {}).sort || "az"; so.onchange = () => { (window.LAYOUT = window.LAYOUT || {}).sort = so.value; edits.set("!layout|sort", so.value); count(); if (window.draw) draw(); }; }
    for (const k of ["accent", "bg", "card", "text"]) {
      const inp = document.getElementById("th-" + k); if (!inp) continue;
      inp.value = (cs.getPropertyValue("--" + k).trim() || "#000000").slice(0, 7);
      inp.oninput = () => { document.documentElement.style.setProperty("--" + k, inp.value); edits.set("!theme|" + site + "|" + k, inp.value); count(); };
    }
  });
  let timer = null, busy = false;
  function count() {
    document.getElementById("ed-n").textContent = edits.size ? `${edits.size} wijziging(en)…` : "klik tekst · sleep blok · hoek = groter/kleiner · × = weg";
    clearTimeout(timer); if (edits.size) timer = setTimeout(save, 2500);
  }
  async function save() {
    if (!edits.size) return;
    if (busy) { clearTimeout(timer); timer = setTimeout(save, 800); return; }
    busy = true; const batch = [...edits]; edits.clear();
    const n = document.getElementById("ed-n"); n.textContent = "opslaan…";
    try {
      const p = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ edits: batch }) });
      if (p.status === 401) { localStorage.removeItem("adminOn"); location.href = "/admin"; return; }
      if (!p.ok) throw new Error((await p.json().catch(() => ({}))).error || ("fout " + p.status));
      if (!edits.size) n.textContent = "✓ opgeslagen";
    } catch (err) { for (const [k, v] of batch) if (!edits.has(k)) edits.set(k, v); n.textContent = "✗ " + err.message + " · klik Opslaan"; }
    finally { busy = false; }
  }
  window.addEventListener("beforeunload", ev => { if (edits.size || busy) { ev.preventDefault(); ev.returnValue = ""; } });

  document.addEventListener("click", async e => {
    const kill = e.target.closest(".blk .kill");
    if (kill) {
      e.preventDefault(); e.stopPropagation();
      const b = kill.parentNode, label = (b.querySelector(".name, .sect") || {}).textContent || b.dataset.bid;
      if (!confirm(`"${label.trim()}" definitief verwijderen van alle sites?`)) return;
      window.REMOVED = [...new Set([...(window.REMOVED || []), b.dataset.bid])];
      b.remove(); edits.set("!removed|all", JSON.stringify(window.REMOVED)); count(); return;
    }
    const del = e.target.closest(".blk .del");
    if (del) {
      e.preventDefault(); e.stopPropagation();
      const b = del.parentNode, site = "gen";
      b.classList.toggle("gone");
      del.textContent = b.classList.contains("gone") ? "↺" : "×";
      const ids = [...document.querySelectorAll(".bento .blk.gone")].map(x => x.dataset.bid);
      window.HIDE = { ...(window.HIDE || {}), [site]: ids };
      edits.set("!hide|" + site, JSON.stringify(ids)); count(); return;
    }
    if (e.target.id === "ed-off") { localStorage.removeItem("adminOn"); fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ logout: true }) }).finally(() => location.reload()); }
    if (e.target.id === "ed-reset" && confirm("Alle blokken terug naar standaardgrootte en A–Z?")) {
      window.LAYOUT = { ...(window.LAYOUT || {}), order: [], size: {}, sort: "az" };
      edits.set("!layout|order", "[]"); edits.set("!layout|size", "{}"); edits.set("!layout|sort", "az");
      const so = document.getElementById("ed-sort"); if (so) so.value = "az"; count(); if (window.draw) draw(); return;
    }
    if (e.target.id === "ed-save") { clearTimeout(timer); save(); }
    if (e.target.id === "ed-web") {
      const name = (prompt("Naam van de web-app") || "").trim(); if (!name) return;
      const url = (prompt("Link (https://…)") || "").trim(); if (!/^https:\/\/\S+$/.test(url)) { alert("Link moet met https:// beginnen"); return; }
      const slug = slugify(name);
      edits.set("~web|" + slug + "|name", name); edits.set("~web|" + slug + "|url", url);
      await save(); location.reload();
    }
  });
})();
