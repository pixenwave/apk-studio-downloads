// GET /api/releases — GitHub releases of the APK repo, trimmed and cached on Vercel's CDN
// (5 min fresh, then served stale while refreshing), so visitors never hit GitHub's 60/hour limit.
// Download links still point straight at GitHub.
// Extra source repos (each app in its own repo) come from apps.json "repos": ["owner/name", ...].
const REPO = "pixenwave/apk-studio-downloads";
module.exports = async (req, res) => {
  try {
    const headers = { Accept: "application/vnd.github+json", "User-Agent": "clauderoulette-site" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const out = [];
    let repos = [REPO];
    try { const m = await (await fetch(`https://raw.githubusercontent.com/${REPO}/main/apps.json`)).json();
      repos = repos.concat((m.repos || []).filter(x => /^[\w.-]+\/[\w.-]+$/.test(x))); } catch (e) {}
    for (const repo of repos) for (let page = 1; page <= 10; page++) {
      const r = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, { headers });
      if (!r.ok) { if (repo === REPO) throw new Error("GitHub " + r.status); break; }
      const batch = await r.json();
      for (const rel of batch) out.push({ draft: rel.draft, published_at: rel.published_at,
        assets: (rel.assets || []).map(a => ({ name: a.name, size: a.size, created_at: a.created_at, browser_download_url: a.browser_download_url })) });
      if (batch.length < 100) break;
    }
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
    res.status(200).json(out);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: String(e.message || e) });
  }
};
