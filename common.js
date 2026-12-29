// Shared by index.html and app.html. Reads GitHub releases live + apps.json (texts per app).
const REPO = "pixenwave/apk-studio-downloads";
const LANGS = { nl: "NL", en: "EN", de: "DE", fr: "FR", es: "ES" };
const T = {
  nl: { typeAll: "Alle soorten", hgL1: "Eén app voor alle Pixenwave Android-apps.", hgL2: "Blader, installeer en update alles op één plek. Nieuwe versies komen vanzelf binnen, dus nooit meer zoeken naar APK's.", hgPerks: "Gratis · geen Play Store nodig · updatet zichzelf", howTitle: "Hoe installeer ik dit op mijn telefoon?", how1: "Tik op ↓ naast Hangar om hangar.apk te downloaden.", how2: "Open het gedownloade bestand (melding of Downloads).", how3: "Android vraagt of je browser mag installeren: tik Instellingen → toestaan → terug.", how4: "Waarschuwt Play Protect: tik Meer details → Toch installeren. De apps staan niet in de Play Store, daarom.", how5: "Open Hangar: die installeert en updatet alle andere apps voor je.", howMac: "Mac-apps: download de .zip, pak uit, rechtsklik op de app → Open (niet genotariseerd).", howIos: "Op iPhone/iPad werken de Android- en Mac-apps niet; probeer de web-apps.", sechangar: "Pixenwave Hangar: één APK voor alles", defines: "{n} apps in 1 APK", inCollection: "Onderdeel van de Claude Roulette APK Collection", secapk: "Alle pixenwave APK's", secmac: "Alle pixenwave Mac-apps", sechtml: "Alle pixenwave web-apps", crLink: "Claude Roulette APK Collection ↗", vers: "versies", genTitle: "Pixenwave", genTag: "Apps op maat, voor specifieke behoeften en verlangens.", pfapk: "Android (APK)", pfhtml: "HTML", pfmac: "Mac", open: "Openen", siteTitle: "Claude Roulette APK Collection", lastUpdate: "Laatste update", allInOne: "Update automatisch alle apps met hangar.apk", orSingle: "Of download losse apps", allApps: "Alles", otherGroup: "Overig", olderShort: "ouder", tagline: "Nieuwste versie van elke app.", reload: "Vernieuwen", loading: "Laden…",
        updated: "Bijgewerkt", online: "online", justNow: "net online gezet", older: "Oudere versies", download: "Download",
        none: "Nog geen APK's gevonden.", details: "Meer info", back: "← Alle apps", about: "Over deze app",
        noAbout: "Uitleg volgt nog.", whatsNew: "Wat is nieuw", notFound: "Deze app bestaat niet (meer).", newBadge: "NIEUW",
        limit: "GitHub-limiet bereikt, probeer het over een uur opnieuw", cachedFrom: "Je ziet de lijst van",
        ago: "geleden", u: [["jaar","jaar"],["maand","maanden"],["week","weken"],["dag","dagen"],["uur","uur"],["minuut","minuten"]] },
  en: { typeAll: "All types", hgL1: "One app for all Pixenwave Android apps.", hgL2: "Browse, install and update everything in one place. New versions arrive automatically, so you never hunt for APKs again.", hgPerks: "Free · no Play Store needed · updates itself", howTitle: "How do I install this on my phone?", how1: "Tap ↓ next to Hangar to download hangar.apk.", how2: "Open the downloaded file (notification or Downloads).", how3: "Android asks to allow installs from your browser: tap Settings → allow → go back.", how4: "If Play Protect warns: tap More details → Install anyway. These apps aren't in the Play Store, that's why.", how5: "Open Hangar: it installs and updates all the other apps for you.", howMac: "Mac apps: download the .zip, unzip, right-click the app → Open (not notarized).", howIos: "On iPhone/iPad the Android and Mac apps don't run; try the web apps.", sechangar: "Pixenwave Hangar: one APK for everything", defines: "{n} apps in 1 APK", inCollection: "Part of the Claude Roulette APK Collection", secapk: "All pixenwave APKs", secmac: "All pixenwave Mac apps", sechtml: "All pixenwave web apps", crLink: "Claude Roulette APK Collection ↗", vers: "versions", genTitle: "Pixenwave", genTag: "Highly customized apps for specific needs and desires.", pfapk: "Android (APK)", pfhtml: "HTML", pfmac: "Mac", open: "Open", siteTitle: "Claude Roulette APK Collection", lastUpdate: "Last update", allInOne: "Automatically update all apps with hangar.apk", orSingle: "Or download single apps", allApps: "All", otherGroup: "Other", olderShort: "older", tagline: "Newest version of every app.", reload: "Refresh", loading: "Loading…",
        updated: "Updated", online: "online", justNow: "just put online", older: "Older versions", download: "Download",
        none: "No APKs found yet.", details: "More info", back: "← All apps", about: "About this app",
        noAbout: "Description coming soon.", whatsNew: "What's new", notFound: "This app doesn't exist (anymore).", newBadge: "NEW",
        limit: "GitHub limit reached, try again in an hour", cachedFrom: "Showing the list from",
        ago: "ago", u: [["year","years"],["month","months"],["week","weeks"],["day","days"],["hour","hours"],["minute","minutes"]] },
  de: { typeAll: "Alle Arten", hgL1: "Eine App für alle Pixenwave-Android-Apps.", hgL2: "Alles an einem Ort durchsuchen, installieren und aktualisieren. Neue Versionen kommen automatisch, nie mehr APKs suchen.", hgPerks: "Kostenlos · kein Play Store nötig · aktualisiert sich selbst", howTitle: "Wie installiere ich das auf meinem Handy?", how1: "Tippe auf ↓ neben Hangar, um hangar.apk zu laden.", how2: "Öffne die geladene Datei (Benachrichtigung oder Downloads).", how3: "Android fragt, ob dein Browser installieren darf: Einstellungen → erlauben → zurück.", how4: "Warnt Play Protect: Weitere Details → Trotzdem installieren. Die Apps sind nicht im Play Store, daher.", how5: "Öffne Hangar: Es installiert und aktualisiert alle anderen Apps für dich.", howMac: "Mac-Apps: .zip laden, entpacken, Rechtsklick auf die App → Öffnen (nicht notarisiert).", howIos: "Auf iPhone/iPad laufen die Android- und Mac-Apps nicht; probiere die Web-Apps.", sechangar: "Pixenwave Hangar: eine APK für alles", defines: "{n} Apps in 1 APK", inCollection: "Teil der Claude Roulette APK Collection", secapk: "Alle pixenwave APKs", secmac: "Alle pixenwave Mac-Apps", sechtml: "Alle pixenwave Web-Apps", crLink: "Claude Roulette APK Collection ↗", vers: "Versionen", genTitle: "Pixenwave", genTag: "Maßgeschneiderte Apps für besondere Bedürfnisse und Wünsche.", pfapk: "Android (APK)", pfhtml: "HTML", pfmac: "Mac", open: "Öffnen", siteTitle: "Claude Roulette APK Collection", lastUpdate: "Letztes Update", allInOne: "Alle Apps automatisch aktualisieren mit hangar.apk", orSingle: "Oder einzelne Apps laden", allApps: "Alle", otherGroup: "Sonstiges", olderShort: "ältere", tagline: "Neueste Version jeder App.", reload: "Aktualisieren", loading: "Lädt…",
        updated: "Aktualisiert", online: "online", justNow: "gerade online", older: "Ältere Versionen", download: "Download",
        none: "Noch keine APKs gefunden.", details: "Mehr Infos", back: "← Alle Apps", about: "Über diese App",
        noAbout: "Beschreibung folgt.", whatsNew: "Neu", notFound: "Diese App gibt es nicht (mehr).", newBadge: "NEU",
        limit: "GitHub-Limit erreicht, versuche es in einer Stunde erneut", cachedFrom: "Du siehst die Liste von vor",
        ago: "", u: [["Jahr","Jahren"],["Monat","Monaten"],["Woche","Wochen"],["Tag","Tagen"],["Stunde","Stunden"],["Minute","Minuten"]] },
  fr: { typeAll: "Tous les types", hgL1: "Une seule app pour toutes les apps Android Pixenwave.", hgL2: "Parcours, installe et mets à jour tout au même endroit. Les nouvelles versions arrivent toutes seules, fini la chasse aux APK.", hgPerks: "Gratuit · sans Play Store · se met à jour tout seul", howTitle: "Comment l'installer sur mon téléphone ?", how1: "Touche ↓ à côté de Hangar pour télécharger hangar.apk.", how2: "Ouvre le fichier téléchargé (notification ou Téléchargements).", how3: "Android demande d'autoriser ton navigateur : Paramètres → autoriser → retour.", how4: "Si Play Protect avertit : Plus de détails → Installer quand même. Les apps ne sont pas sur le Play Store.", how5: "Ouvre Hangar : il installe et met à jour toutes les autres apps.", howMac: "Apps Mac : télécharge le .zip, décompresse, clic droit sur l'app → Ouvrir (non notarisée).", howIos: "Sur iPhone/iPad les apps Android et Mac ne marchent pas ; essaie les apps web.", sechangar: "Pixenwave Hangar : un APK pour tout", defines: "{n} apps dans 1 APK", inCollection: "Fait partie de la Claude Roulette APK Collection", secapk: "Tous les APK pixenwave", secmac: "Toutes les apps Mac pixenwave", sechtml: "Toutes les apps web pixenwave", crLink: "Claude Roulette APK Collection ↗", vers: "versions", genTitle: "Pixenwave", genTag: "Des apps sur mesure pour des besoins et des envies précis.", pfapk: "Android (APK)", pfhtml: "HTML", pfmac: "Mac", open: "Ouvrir", siteTitle: "Claude Roulette APK Collection", lastUpdate: "Dernière mise à jour", allInOne: "Mettre à jour toutes les apps automatiquement avec hangar.apk", orSingle: "Ou télécharger une app", allApps: "Tout", otherGroup: "Autres", olderShort: "anciennes", tagline: "Dernière version de chaque app.", reload: "Actualiser", loading: "Chargement…",
        updated: "Mis à jour", online: "en ligne", justNow: "tout juste en ligne", older: "Anciennes versions", download: "Télécharger",
        none: "Aucun APK pour l'instant.", details: "Plus d'infos", back: "← Toutes les apps", about: "À propos",
        noAbout: "Description à venir.", whatsNew: "Nouveautés", notFound: "Cette app n'existe pas (ou plus).", newBadge: "NOUVEAU",
        limit: "Limite GitHub atteinte, réessaie dans une heure", cachedFrom: "Liste datant d'il y a",
        ago: "", u: [["an","ans"],["mois","mois"],["semaine","semaines"],["jour","jours"],["heure","heures"],["minute","minutes"]] },
  es: { typeAll: "Todos los tipos", hgL1: "Una sola app para todas las apps Android de Pixenwave.", hgL2: "Explora, instala y actualiza todo en un solo lugar. Las versiones nuevas llegan solas, sin buscar más APK.", hgPerks: "Gratis · sin Play Store · se actualiza solo", howTitle: "¿Cómo lo instalo en mi móvil?", how1: "Toca ↓ junto a Hangar para descargar hangar.apk.", how2: "Abre el archivo descargado (notificación o Descargas).", how3: "Android pide permitir instalar desde tu navegador: Ajustes → permitir → volver.", how4: "Si Play Protect avisa: Más detalles → Instalar de todos modos. Las apps no están en Play Store.", how5: "Abre Hangar: instala y actualiza todas las demás apps.", howMac: "Apps Mac: descarga el .zip, descomprime, clic derecho en la app → Abrir (no notarizada).", howIos: "En iPhone/iPad las apps Android y Mac no funcionan; prueba las apps web.", sechangar: "Pixenwave Hangar: un APK para todo", defines: "{n} apps en 1 APK", inCollection: "Parte de la Claude Roulette APK Collection", secapk: "Todos los APK de pixenwave", secmac: "Todas las apps Mac de pixenwave", sechtml: "Todas las apps web de pixenwave", crLink: "Claude Roulette APK Collection ↗", vers: "versiones", genTitle: "Pixenwave", genTag: "Apps a medida para necesidades y deseos concretos.", pfapk: "Android (APK)", pfhtml: "HTML", pfmac: "Mac", open: "Abrir", siteTitle: "Claude Roulette APK Collection", lastUpdate: "Última actualización", allInOne: "Actualiza todas las apps automáticamente con hangar.apk", orSingle: "O descargar apps sueltas", allApps: "Todo", otherGroup: "Otras", olderShort: "anteriores", tagline: "Última versión de cada app.", reload: "Actualizar", loading: "Cargando…",
        updated: "Actualizado", online: "online", justNow: "recién publicado", older: "Versiones anteriores", download: "Descargar",
        none: "Aún no hay APKs.", details: "Más info", back: "← Todas las apps", about: "Sobre esta app",
        noAbout: "Descripción próximamente.", whatsNew: "Novedades", notFound: "Esta app no existe (ya).", newBadge: "NUEVO",
        limit: "Límite de GitHub alcanzado, inténtalo en una hora", cachedFrom: "Lista de hace",
        ago: "", u: [["año","años"],["mes","meses"],["semana","semanas"],["día","días"],["hora","horas"],["minuto","minutos"]] }
};

let lang = localStorage.getItem("lang") ||
  (Object.keys(LANGS).find(l => (navigator.language || "").toLowerCase().startsWith(l)) || "en");
// UI texts: built-in defaults, overridden per language by apps.json "ui" (editable in admin mode)
const T_DEFAULT = { logo: "◆", stapk: "APK", sthtml: "WEB", stmac: "MAC" };
const t = k => { const o = (window.UI_OVERRIDE || {})[lang]; return (o && o[k] != null && o[k] !== "") ? o[k] : (T[lang][k] ?? T_DEFAULT[k]); };
// same text wrapped so edit mode can change it in place
const tt = k => `<span data-edit="!ui|${k}|${lang}">${esc(t(k))}</span>`;
function applySiteTitle() {
  document.querySelectorAll("h1.site").forEach(h => h.innerHTML = tt("siteTitle"));
}
function setLang(l) { lang = l; localStorage.setItem("lang", l); document.documentElement.lang = l; }
document.documentElement.lang = lang;

// "ArchiveRoulette-v0.4.1.apk" / "ArchiveRoulette-mac-v0.74.zip" -> { app, version, platform }
function parseName(file) {
  const m = file.match(/^(.+?)(?:[-_ ](mac|macos|osx))?[-_ ]v?(\d+(?:\.\d+)*)\.(apk|zip|dmg)$/i);
  const ext = (file.match(/\.(\w+)$/) || [])[1] || "";
  const platform = /^apk$/i.test(ext) ? "apk" : (m && m[2]) || /^dmg$/i.test(ext) ? "mac" : "";
  return m ? { app: m[1], version: m[3], platform } : { app: file.replace(/\.\w+$/, ""), version: "", platform };
}
function cmpVer(a, b) {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
}
function slugify(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function prettyApp(s) { return s.replace(/[-_]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2"); }
function span(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const secs = [31536000, 2592000, 604800, 86400, 3600, 60];
  for (let i = 0; i < secs.length; i++) {
    const n = Math.floor(s / secs[i]);
    if (n >= 1) return `${n} ${t("u")[i][n === 1 ? 0 : 1]}`;
  }
  return "";
}
function onlineText(iso) { const a = span(iso); return a ? `${a} ${t("online")}` : t("justNow"); }
function mb(bytes) { return (bytes / 1048576).toFixed(1) + " MB"; }
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function txt(obj) { return obj ? (obj[lang] || obj.en || obj.nl || Object.values(obj)[0]) : ""; }

// -> [{ slug, name, about, changes, files: [{name, version, url, size, date}] }] newest first
// One site for everything (user 2026-12-08: clauderoulette + pixenwave merged): every host shows all platforms.
window.PLATFORMS = ["apk", "html", "mac"];
window.CR_HOST = /clauderoulette/i.test(location.hostname);
window.GENERAL = window.PLATFORMS.length > 1;
function buildApps(releases, meta) {
  window.UI_OVERRIDE = (meta && meta.ui) || {};
  window.APP_ORDER = (meta && meta.appOrder) || [];
  window.LAYOUT = (meta && meta.layout) || {};
  window.HIDE = (meta && meta.hide) || {};
  window.REMOVED = (meta && meta.removed) || [];
  applyTheme((meta && meta.theme) || {});
  window.META_GROUPS = Object.entries((meta && meta.groups) || {}).map(([key, g]) => ({ key, ...g }));
  const defs = Object.entries((meta && meta.apps) || {}).map(([slug, d]) => ({ slug, ...d, re: d.match ? new RegExp(d.match, "i") : null }));
  const apps = new Map();
  for (const r of releases) {
    if (r.draft) continue;
    for (const a of r.assets || []) {
      const p = parseName(a.name);
      const pslug = p.platform && p.platform !== "apk" ? slugify(p.app.replace(/[-_ ](mac|macos|osx)$/i, "")) + "-" + p.platform : "";
      const extraOk = pslug && meta && meta.apps && Object.entries(meta.apps).some(([k, v]) => v.cr && (k === pslug || (v.match && new RegExp(v.match, "i").test(a.name))));
      if (!p.platform || !((window.PLATFORMS || ["apk"]).includes(p.platform) || extraOk)) continue; // apps["x-mac"].cr = also on clauderoulette
      const def = defs.find(d => d.re && d.re.test(p.platform === "apk" ? a.name : a.name.replace(/[-_ ](mac|macos|osx)(?=[-_ ]v?\d)/i, "")));
      if (def && def.hidden) continue;
      const base = def ? def.slug : slugify(p.app), slug = p.platform === "apk" ? base : base + "-" + p.platform;
      const ov = (meta && meta.apps && slug !== base && meta.apps[slug]) || {}; // per-platform override, e.g. apps["archiveroulette-mac"]
      if (!apps.has(slug)) apps.set(slug, { slug, base, platform: p.platform, name: ov.name || (def ? def.name : prettyApp(p.app)), wide: !!(ov.wide || (def && def.wide && slug === base)),
        about: ov.about || (def && def.about), short: ov.short || (def && def.short), group: def && def.group, pinned: !!(def && def.pinned), label: def && def.label, defines: def && def.defines, changes: (def && def.changes) || {}, files: [] });
      apps.get(slug).files.push({ name: a.name, version: p.version, url: a.browser_download_url, size: a.size,
        date: a.created_at || r.published_at });
    }
  }
  // HTML apps: apps.json "web": { slug: { name, url, short, ... } } -> open in the browser, no download
  if ((window.PLATFORMS || ["apk"]).includes("html"))
    for (const [slug, w] of Object.entries((meta && meta.web) || {})) {
      if (w.hidden || !w.url) continue;
      const s = slug + "-html";
      apps.set(s, { slug: s, base: w.icon || slug, platform: "html", name: w.name || prettyApp(slug), about: w.about, short: w.short,
        group: w.group, pinned: false, changes: w.changes || {}, key: slug, set: w.set || "", keywords: w.keywords || "",
        files: [{ name: w.url, version: w.version || "", url: w.url, size: 0, date: w.date || "", web: true }] });
    }
  const list = [...apps.values()];
  dateWebApps(list);
  for (const g of list) g.files.sort((p, q) => cmpVer(q.version, p.version) || new Date(q.date) - new Date(p.date));
  // same version uploaded twice (several releases) -> show it once, newest upload wins
  for (const g of list) g.files = g.files.filter((f, i, a) => !f.version || a.findIndex(x => x.version === f.version) === i);
  window.LAST_APPS = list;
  return list.sort((p, q) => (q.pinned - p.pinned) || new Date(q.files[0].date) - new Date(p.files[0].date));
}

// HTML apps without a date of their own take the newest upload of the same app on Mac/Android (built from the same source).
// A tabbed set (w.set names the entry that holds the tabs) takes the newest date of the pages in it.
function dateWebApps(list) {
  const web = list.filter(g => g.platform === "html");
  const newestOf = gs => gs.reduce((m, g) => g.files.reduce((n, f) => (f.date > n ? f.date : n), m), "");
  for (const g of web) if (!g.files[0].date) g.files[0].date = newestOf(list.filter(x => x.platform !== "html" && x.base === g.base));
  for (const g of web) { const inside = web.filter(x => x.set === g.key); if (inside.length) g.files[0].date = newestOf([g, ...inside]); }
  for (const g of web) if (!g.files[0].date) g.files[0].date = "2026-01-01";
}

async function fetchReleases() {
  // Cached copy on our own domain first (no GitHub rate limit per visitor), GitHub directly as fallback
  if (location.hostname !== "localhost") {
    try { const r = await fetch("/api/releases"); if (r.ok) return await r.json(); } catch (e) {}
  }
  const out = [], extra = ((await fetchMeta().catch(() => ({}))).repos || []);
  for (const repo of [REPO, ...extra]) for (let page = 1; page <= 10; page++) {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`,
                            { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) { if (repo !== REPO) break; throw new Error(res.status === 403 ? t("limit") : "GitHub " + res.status); }
    const batch = await res.json();
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}
async function fetchMeta() {
  // Live copy on GitHub first (admin edits show up without a redeploy), then the deployed copy
  // Admins read through the GitHub API (no CDN cache), so saved edits show right away after a reload.
  const admin = localStorage.getItem("adminOn") && !localStorage.getItem("editOff");
  const live = [`https://raw.githubusercontent.com/${REPO}/main/apps.json?t=${Math.floor(Date.now() / 60000)}`];
  if (admin) live.unshift(`https://api.github.com/repos/${REPO}/contents/apps.json?ref=main&t=${Date.now()}`);
  for (const u of (location.hostname === "localhost" ? [] : live).concat("/apps.json")) {
    try { const r = await fetch(u, { cache: "no-store", headers: u.includes("api.github") ? { Accept: "application/vnd.github.raw+json" } : {} }); if (r.ok) return await r.json(); } catch (e) {}
  }
  return {};
}

// Loads data (cache first, then live) and calls draw(apps, statusText, isError)
async function loadData(draw) {
  const KEY = "apk-cache-v3";
  const cached = JSON.parse(localStorage.getItem(KEY) || "null");
  const stamp = apps => apps && apps.length ? `${t("lastUpdate")}: ${span(apps.reduce((m, g) => g.files[0].date > m ? g.files[0].date : m, "")) || t("justNow")} ${t("ago")}`.trim() : "";
  if (cached) { const a = buildApps(cached.rel, cached.meta); draw(a, stamp(a), false); }
  try {
    const [rel, meta] = await Promise.all([fetchReleases(), fetchMeta()]);
    localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), rel, meta }));
    const a = buildApps(rel, meta); draw(a, stamp(a), false);
  } catch (e) {
    if (!cached) draw(null, e.message + ".", true); // only show an error when there is nothing to show
  }
}

// One globe button; the language is picked from the system by default
function langSwitch(onChange) {
  const el = document.getElementById("langs");
  const names = { nl: "Nederlands", en: "English", de: "Deutsch", fr: "Français", es: "Español" };
  el.innerHTML = `<button type="button" class="globe" aria-label="Language">🌐 ${LANGS[lang]}</button>
    <span class="lmenu" hidden>${Object.keys(LANGS).map(k =>
      `<button type="button" data-l="${k}" class="${k === lang ? "on" : ""}">${names[k]}</button>`).join("")}</span>`;
  const menu = el.querySelector(".lmenu");
  el.onclick = e => {
    e.stopPropagation();
    if (e.target.closest(".globe")) { menu.hidden = !menu.hidden; return; }
    const l = e.target.dataset.l; if (l) { setLang(l); langSwitch(onChange); onChange(); }
  };
  if (!window._lmClose) { window._lmClose = true; document.addEventListener("click", () => document.querySelectorAll(".lmenu").forEach(m => m.hidden = true)); }
}

// Easter egg: tap the page title 5 times quickly -> admin page
(function () {
  let taps = [];
  document.addEventListener("click", e => {
    if (!e.target.closest("h1")) return;
    const now = Date.now(); taps = taps.filter(x => now - x < 2000); taps.push(now);
    if (taps.length >= 5) location.href = "/admin";
  });
})();

// Admin-only switch at the very top: edit mode on/off without logging out.
if (localStorage.getItem("adminOn")) document.addEventListener("DOMContentLoaded", () => {
  const on = !localStorage.getItem("editOff");
  const b = document.createElement("label");
  b.id = "adm-toggle";
  b.innerHTML = `<span>Admin</span><input type="checkbox" ${on ? "checked" : ""}><i></i><span>${on ? "Bewerken aan" : "Bewerken uit"}</span>`;
  b.querySelector("input").onchange = e => { e.target.checked ? localStorage.removeItem("editOff") : localStorage.setItem("editOff", "1"); location.reload(); };
  document.body.prepend(b);
  document.body.classList.add("has-adm");
});

// Per-site colours from apps.json "theme": { cr: { accent, bg }, gen: { ... } } (set in admin mode)
function applyTheme(th) {
  window.THEME = th; const s = th.gen || {}, r = document.documentElement.style;
  for (const k of ["accent", "bg", "card", "text"]) if (/^#[0-9a-f]{6}$/i.test(s[k] || "")) r.setProperty("--" + k, s[k]); else r.removeProperty("--" + k);
}
