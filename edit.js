// Inline edit mode, loaded only after unlocking with the admin password (see /admin).
// Click a text to edit it; "Opslaan" sends the changes to /api/save, which checks the password and commits apps.json.
(function () {
  const edits = new Map(); // "slug|field|lang" -> text

  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9;background:#1b1d21;border:2px solid #3ddc84;border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center;font-size:14px;box-shadow:0 6px 24px #0008";
  bar.innerHTML = `<b style="color:#3ddc84">✎ Bewerken</b><span id="ed-n" style="color:#9aa0a8">klik op een tekst</span>
    <button id="ed-save" type="button" style="background:#3ddc84;color:#0b2414;border:0;font-weight:700">Opslaan</button>
    <button id="ed-off" type="button">Uitloggen</button>`;
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(bar));
  const st = document.createElement("style");
  st.textContent = "[data-edit]{outline:1px dashed #3ddc8466;outline-offset:2px;border-radius:4px;min-width:40px;display:inline-block}[data-edit]:focus{outline:2px solid #3ddc84;background:#0c0d0f}.short[data-edit]{display:block}.short[data-edit]:empty:before{content:'+ korte uitleg';color:#555}.kw[data-edit]:empty:before{content:'+ kernwoorden';color:#555}";
  document.head.appendChild(st);

  window.EDIT = {
    decorate() {
      // category per app (tiles on the home page) + rename categories (chips/headings)
      const groups = window.META_GROUPS || [];
      document.querySelectorAll(".tile[data-slug]").forEach(tile => {
        if (tile.querySelector(".gsel")) return;
        const slug = tile.dataset.slug, k = slug + "|group";
        const curApp = (window.LAST_APPS || []).find(a => a.slug === slug) || {};
        const cur = edits.has(k) ? edits.get(k) : (curApp.group || "");
        const sel = document.createElement("select"); sel.className = "gsel";
        sel.style.cssText = "margin-top:6px;max-width:100%;font-size:11px;background:#0c0d0f;color:#ddd;border:1px solid #333;border-radius:6px";
        sel.innerHTML = `<option value="">—</option>` + groups.map(g => `<option value="${g.key}" ${g.key === cur ? "selected" : ""}>${esc(txt(g.name))}</option>`).join("") + `<option value="+">+ nieuwe categorie…</option>`;
        sel.onclick = e => e.stopPropagation();
        sel.onchange = () => {
          let v = sel.value;
          if (v === "+") {
            const name = (prompt("Naam van de nieuwe categorie") || "").trim();
            if (!name) { sel.value = cur; return; }
            v = slugify(name) || ("cat" + Date.now());
            edits.set("@" + v + "|name|" + lang, name);
            const o = document.createElement("option"); o.value = v; o.textContent = name; sel.insertBefore(o, sel.lastChild); sel.value = v;
          }
          edits.set(k, v); count();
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
  function count() { document.getElementById("ed-n").textContent = edits.size ? `${edits.size} wijziging(en)` : "klik op een tekst"; }

  document.addEventListener("click", async e => {
    if (e.target.id === "ed-off") { localStorage.removeItem("adminOn"); fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ logout: true }) }).finally(() => location.reload()); }
    if (e.target.id !== "ed-save" || !edits.size) return;
    const n = document.getElementById("ed-n"); n.textContent = "opslaan…";
    try {
      const p = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ edits: [...edits] }) });
      if (p.status === 401) { localStorage.removeItem("adminOn"); location.href = "/admin"; return; }
      if (!p.ok) throw new Error((await p.json().catch(() => ({}))).error || ("fout " + p.status));
      edits.clear(); n.textContent = "✓ opgeslagen, binnen ~5 min live voor iedereen";
    } catch (err) { n.textContent = "✗ " + err.message; }
  });
})();
