// One page with tabs for a family of HTML pages. Each tab is the original page in a frame: it loads the first
// time you open it and stays alive, so what you made in one tab is still there when you come back.
// pxSet(title, [[id, label, url], ...]); the address bar keeps #id, so a tab can be linked or shared.
window.pxSet = function (title, tabs) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const link = (cls, text, href, label) => { const a = el("a", cls, text); a.href = href; a.title = label; a.setAttribute("aria-label", label); return a; };
  const bar = el("header", "bar"), nav = el("nav", "tabs"), stage = el("main", "stage");
  const alone = link("alone", "↗", "#", "Open this tab on its own");
  alone.target = "_blank"; alone.rel = "noopener";
  nav.setAttribute("role", "tablist");
  bar.append(link("home", "◆", "/collection#html", "All HTML apps"), el("h1", "", title), nav, alone);
  document.body.append(bar, stage);
  const buttons = new Map(), frames = new Map();
  for (const [id, label] of tabs) {
    const b = el("button", "", label); b.type = "button"; b.setAttribute("role", "tab"); b.onclick = () => show(id);
    nav.append(b); buttons.set(id, b);
  }
  // the web apps bring their own site header and footer; inside a tab the bar above already does that job
  function trim(f) {
    try { const d = f.contentDocument, s = d.createElement("style"); s.textContent = ".pw-strip,.pw-foot{display:none!important}"; d.head.append(s); } catch (e) {}
  }
  function show(wanted) {
    const [id, label, url] = tabs.find(t => t[0] === wanted) || tabs[0];
    if (!frames.has(id)) {
      const f = el("iframe"); f.title = `${title}: ${label}`;
      f.allow = "fullscreen; camera; microphone; autoplay; clipboard-read; clipboard-write; web-share";
      f.addEventListener("load", () => trim(f)); f.src = url;
      stage.append(f); frames.set(id, f);
    }
    for (const [k, f] of frames) f.hidden = k !== id;
    for (const [k, b] of buttons) { b.classList.toggle("on", k === id); b.setAttribute("aria-selected", k === id); }
    buttons.get(id).scrollIntoView({ block: "nearest", inline: "nearest" });
    alone.href = url;
    if (wanted && location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
  }
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
};
