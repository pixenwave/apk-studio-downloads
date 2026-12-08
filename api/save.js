// POST /api/save  { password, data? | edits? }
// Checks the password against ADMIN_PASSWORD (Vercel env var). With data, commits it as
// apps.json to GitHub using GITHUB_TOKEN (Vercel env var, fine-grained, contents:write on this repo only).
// Without data it only checks the password (used to unlock edit mode).
const crypto = require("crypto");
const REPO = "pixenwave/apk-studio-downloads";
const API = `https://api.github.com/repos/${REPO}/contents/apps.json`;

function same(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

// Login cookie: "<expiry>.<hmac>", HttpOnly + SameSite=Strict, valid 30 days. No password is kept in the browser.
const DAYS = 30;
const sign = (exp, key) => crypto.createHmac("sha256", key + "|cookie").update(String(exp)).digest("hex");
function cookieOk(req, key) {
  const m = /(?:^|;\s*)cr_admin=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie || "");
  if (!m || Number(m[1]) < Date.now()) return false;
  return same(m[2], sign(m[1], key));
}
function setCookie(res, key) {
  const exp = Date.now() + DAYS * 86400000;
  res.setHeader("Set-Cookie", `cr_admin=${exp}.${sign(exp, key)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${DAYS * 86400}`);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { ADMIN_PASSWORD, GITHUB_TOKEN } = process.env;
  if (!ADMIN_PASSWORD) return res.status(500).json({ error: "ADMIN_PASSWORD not set in Vercel" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  if (body.logout) {
    res.setHeader("Set-Cookie", "cr_admin=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0");
    return res.status(200).json({ ok: true });
  }
  const byPassword = body.password != null && same(body.password, ADMIN_PASSWORD);
  if (!byPassword && !cookieOk(req, ADMIN_PASSWORD)) {
    if (body.password != null) await new Promise(r => setTimeout(r, 1500)); // slow down guessing
    return res.status(401).json({ error: body.password != null ? "wrong password" : "not logged in" });
  }
  if (byPassword) setCookie(res, ADMIN_PASSWORD); // log in / renew 30 days
  if (!body.data && !body.edits) return res.status(200).json({ ok: true });
  if (!GITHUB_TOKEN) return res.status(500).json({ error: "GITHUB_TOKEN not set in Vercel" });

  const headers = { Accept: "application/vnd.github+json", Authorization: `Bearer ${GITHUB_TOKEN}`, "User-Agent": "clauderoulette-admin" };
  const cur = await fetch(`${API}?ref=main`, { headers });
  if (!cur.ok) return res.status(502).json({ error: "GitHub read " + cur.status });
  const cj = await cur.json(), sha = cj.sha;
  let data = body.data;
  if (body.edits) { // [["slug|field|lang", "text"], ...] applied to the current file
    data = JSON.parse(Buffer.from(cj.content, "base64").toString("utf8"));
    for (const [key, val] of body.edits) {
      const [slug, field, l] = String(key).split("|");
      if (!slug || !field) continue;
      if (slug === "!layout") { // bento: "!layout|order" = [block ids], "!layout|size" = {id: [w, h]}
        data.layout = data.layout || {};
        if (field === "sort") { if (["az", "new", "custom"].includes(String(val))) data.layout.sort = String(val); continue; }
        let v; try { v = JSON.parse(val); } catch (e) { continue; }
        if (field === "order" && Array.isArray(v)) data.layout.order = v.map(String).filter(x => /^[a-z0-9:A-Z-]+$/.test(x));
        if (field === "size" && v && typeof v === "object") {
          const out = {};
          for (const [k, s] of Object.entries(v)) if (/^[a-z0-9:A-Z-]+$/.test(k) && Array.isArray(s))
            out[k] = [Math.max(1, Math.min(99, s[0] | 0)), Math.max(1, Math.min(12, s[1] | 0))];
          data.layout.size = out;
        }
        continue;
      }
      if (slug === "!theme") { // colours per site: "!theme|cr|accent" = "#rrggbb"
        if (!["cr", "gen"].includes(field) || !["accent", "bg", "card", "text"].includes(l) || !/^#[0-9a-f]{6}$/i.test(String(val))) continue;
        data.theme = data.theme || {}; (data.theme[field] = data.theme[field] || {})[l] = String(val);
        continue;
      }
      if (slug === "!removed") { // fully deleted blocks (all sites): JSON array of block ids
        let arr; try { arr = JSON.parse(val); } catch (e) { continue; }
        if (Array.isArray(arr)) data.removed = [...new Set(arr.map(String).filter(x => /^[a-z0-9:A-Z-]+$/.test(x)))];
        continue;
      }
      if (slug === "!hide") { // removed blocks per site: "!hide|cr" / "!hide|gen" = JSON array of block ids
        let arr; try { arr = JSON.parse(val); } catch (e) { continue; }
        if (!Array.isArray(arr) || !["cr", "gen"].includes(field)) continue;
        data.hide = data.hide || {}; data.hide[field] = arr.map(String).filter(x => /^[a-z0-9:A-Z-]+$/.test(x));
        continue;
      }
      if (slug === "~web") { // HTML apps: "~web|slug|name" / "~web|slug|url" / "~web|slug|short|lang"
        const ws = String(field).replace(/[^a-z0-9-]/g, ""), wf = l; if (!ws) continue;
        const w = ((data.web = data.web || {})[ws] = data.web[ws] || {});
        if (wf === "name") w.name = String(val).slice(0, 80);
        else if (wf === "url" && /^https:\/\/\S+$/.test(String(val))) { w.url = String(val); w.date = w.date || new Date().toISOString(); }
        continue;
      }
      if (slug === "!order") { // drag & drop: "!order|apps" / "!order|groups", value = JSON array of keys
        let arr; try { arr = JSON.parse(val); } catch (e) { continue; }
        if (!Array.isArray(arr)) continue;
        arr = arr.map(String).filter(x => /^[a-z0-9-]+$/.test(x));
        if (field === "apps") data.appOrder = arr;
        if (field === "groups" && data.groups) {
          const g = {}; for (const k of arr) if (data.groups[k]) g[k] = data.groups[k];
          for (const k of Object.keys(data.groups)) if (!g[k]) g[k] = data.groups[k];
          data.groups = g;
        }
        continue;
      }
      if (slug === "!ui") { // site-wide UI text: "!ui|key|lang"
        if (!/^[A-Za-z]+$/.test(field) || !/^[a-z]{2}$/.test(l || "")) continue;
        data.ui = data.ui || {}; const u = data.ui[l] = data.ui[l] || {};
        if (val) u[field] = String(val); else delete u[field];
        continue;
      }
      if (slug.startsWith("@")) { // category name: "@key|name|lang"
        const gk = slug.slice(1).replace(/[^a-z0-9-]/g, ""); if (!gk || field !== "name") continue;
        data.groups = data.groups || {}; const g = data.groups[gk] = data.groups[gk] || { name: {} };
        if (val) g.name[l] = String(val); else delete g.name[l];
        if (!Object.keys(g.name).length) delete data.groups[gk];
        continue;
      }
      if (/-html$/.test(slug) && data.web && data.web[slug.slice(0, -5)]) { // edits on a web-app block go to its "web" entry
        const w = data.web[slug.slice(0, -5)];
        if (field === "name" || field === "group") { if (val) w[field] = String(val); else delete w[field]; }
        else if (["short", "about"].includes(field) && /^[a-z]{2}$/.test(l || "")) { w[field] = w[field] || {}; if (val) w[field][l] = String(val); else delete w[field][l]; }
        continue;
      }
      if (field === "group") { const a = data.apps[slug] = data.apps[slug] || {}; if (val) a.group = String(val); else delete a.group; continue; }
      const a = data.apps[slug] = data.apps[slug] || {};
      if (field === "name") { a.name = String(val); continue; }
      let obj;
      if (field.startsWith("changes:")) { a.changes = a.changes || {}; const v = field.slice(8); obj = a.changes[v] = a.changes[v] || {}; }
      else if (["short", "about"].includes(field)) obj = a[field] = a[field] || {};
      else continue;
      if (val) obj[l] = String(val); else delete obj[l];
    }
  }
  if (!data || typeof data !== "object" || !data.apps) return res.status(400).json({ error: "invalid data" });
  const content = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8").toString("base64");
  const put = await fetch(API, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "Edit site texts via admin", content, sha, branch: "main" }) });
  if (!put.ok) return res.status(502).json({ error: "GitHub write " + put.status });
  return res.status(200).json({ ok: true });
};
