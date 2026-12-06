// Inline edit mode, loaded only after unlocking with the admin password (see /admin).
// Click a text to edit it; "Opslaan" sends the changes to /api/save, which checks the password and commits apps.json.
(function () {
  const pw = sessionStorage.getItem("adminPw");
  const edits = new Map(); // "slug|field|lang" -> text

  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9;background:#1b1d21;border:2px solid #3ddc84;border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center;font-size:14px;box-shadow:0 6px 24px #0008";
  bar.innerHTML = `<b style="color:#3ddc84">✎ Bewerken</b><span id="ed-n" style="color:#9aa0a8">klik op een tekst</span>
    <button id="ed-save" type="button" style="background:#3ddc84;color:#0b2414;border:0;font-weight:700">Opslaan</button>
    <button id="ed-off" type="button">Uit</button>`;
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(bar));
  const st = document.createElement("style");
  st.textContent = "[data-edit]{outline:1px dashed #3ddc8466;outline-offset:2px;border-radius:4px;min-width:40px;display:inline-block}[data-edit]:focus{outline:2px solid #3ddc84;background:#0c0d0f}.short[data-edit]{display:block}.short[data-edit]:empty:before{content:'+ korte uitleg';color:#555}.kw[data-edit]:empty:before{content:'+ kernwoorden';color:#555}";
  document.head.appendChild(st);

  window.EDIT = {
    decorate() {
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
    if (e.target.id === "ed-off") { sessionStorage.removeItem("adminPw"); location.reload(); }
    if (e.target.id !== "ed-save" || !edits.size) return;
    const n = document.getElementById("ed-n"); n.textContent = "opslaan…";
    try {
      const p = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, edits: [...edits] }) });
      if (!p.ok) throw new Error((await p.json().catch(() => ({}))).error || ("fout " + p.status));
      edits.clear(); n.textContent = "✓ opgeslagen, binnen ~5 min live voor iedereen";
    } catch (err) { n.textContent = "✗ " + err.message; }
  });
})();
