#!/usr/bin/env python3
"""Regenerate README.md and apps/*.md from the APK assets on the GitHub release.

Run from the repo root after uploading new APKs:  python3 scripts/make_pages.py
Stdlib only. Reads the public GitHub API (no token needed).
"""
import json, re, urllib.request
from pathlib import Path

REPO = "pixenwave/apk-studio-downloads"
TAG = "apk-2026-12-04"
RELEASE_URL = f"https://github.com/{REPO}/releases/tag/{TAG}"
# Assets from every release are used; if a name appears twice, TAG wins.

# slug, name, asset prefix, version filter, one-line description
APPS = [
    ("overview", "Pixenwave Overview", "PixenwaveOverview", None,
     "Icon grid of all pixenwave apps: opens installed ones, links to downloads for missing ones and flags updates."),
    ("hangar", "Hangar", "Hangar", None,
     "Launcher and updater: opens all apps on this page, installs missing ones and updates them from this release."),
    ("playground", "Playground", "Playground", None,
     "The big toy box: Movements plus voxel maps, Voxel World, stickers and many small toys and tools."),
    ("playverse", "Playverse", "Playverse", None,
     "Fresh rebuild of Playground: voxel world and studio, 15 toys and 5 tools."),
    ("blockbloom", "Blockbloom", "Blockbloom", None,
     "Pen-first voxel app: Voxel World island, Voxel Studio with .vox import/export, 12 toys and 4 tools."),
    ("driftbox", "Driftbox", "Driftbox", None,
     "Six calm S Pen toys: falling sand, pond ripples, orbits, kaleidoscope, air harp and a bird swarm."),
    ("linen", "Linen", "Linen", None,
     "All-in-one app, calm pastel style: draw, voxel clay, still-life toys, media player and photo framing."),
    ("neoncade", "Neoncade", "Neoncade", None,
     "All-in-one app, neon retro arcade style: pixel toys, Block Forge voxels, Pixel Pad, Jukebox and Crop Lab."),
    ("anvil", "Anvil", "Anvil", None,
     "All-in-one app, dark pro workbench: files, player, crop, sketch, voxel, simulations and a spirit level."),
    ("archiveroulette", "ArchiveRoulette", "ArchiveRoulette", None,
     "ArchiveRoulette for Android."),
    ("movements", "Movements", "Movements", None,
     "The original Movements app (also included inside Playground)."),
    ("upward", "Upward", "Upward", None,
     "Mood journal on the emotional guidance scale: find where you are, write or draw about it, step up one level at a time."),
    ("fileplayer2", "FilePlayer 2", "FilePlayer", lambda v: v[0] >= 3,
     "Media player for your own files, with background playback."),
    ("fileplayer", "FilePlayer", "FilePlayer", lambda v: v[0] < 3,
     "Simple player for your own files (new version of the first FilePlayer)."),
    ("cropstudio", "Crop Studio", "CropStudio", None,
     "Crop, rotate and edit photos."),
]
# Assets named FilePlayer2-v*.apk also belong to FilePlayer 2.
EXTRA_PREFIXES = {"fileplayer2": ["FilePlayer2"]}

NAME_RE = re.compile(r"^([A-Za-z0-9]+)-v(\d+(?:\.\d+)*)\.apk$")


def vtuple(s):
    return tuple(int(x) for x in s.split("."))


def fetch_assets():
    """Return {asset name: download url} over all releases."""
    url = f"https://api.github.com/repos/{REPO}/releases?per_page=100"
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json",
                                               "User-Agent": "make-pages"})
    with urllib.request.urlopen(req) as r:
        releases = json.load(r)
    assets = {}
    for rel in sorted(releases, key=lambda r: r["tag_name"] == TAG):
        for a in rel["assets"]:
            assets[a["name"]] = a["browser_download_url"]
    return assets


def versions_for(app, assets):
    slug, _, prefix, flt, _ = app
    prefixes = [prefix] + EXTRA_PREFIXES.get(slug, [])
    found = []
    for name in assets:
        m = NAME_RE.match(name)
        if not m or m.group(1) not in prefixes:
            continue
        v = vtuple(m.group(2))
        if m.group(1) == prefix and flt and not flt(v):
            continue
        found.append((v, m.group(2), name, assets[name]))
    return sorted(found, reverse=True)


def more_apps(current):
    lines = ["## More apps", "",
             "This is one of several Android apps by **pixenwave**. "
             "See [all apps](../README.md), or get them all with [Pixenwave Overview](overview.md) or [Hangar](hangar.md).", ""]
    for slug, name, *_rest in APPS:
        if slug != current:
            lines.append(f"- [{name}]({slug}.md)")
    return lines


def page(app, vers):
    slug, name, _, _, desc = app
    out = [f"# {name}", "", desc, ""]
    if vers:
        _, ver, asset, url = vers[0]
        out += [f"**Latest version:** {ver}", "",
                f"**[⬇ Download {asset}]({url})**", ""]
        if len(vers) > 1:
            out += ["Older versions: " + ", ".join(f"[{v}]({u})" for _, v, _, u in vers[1:]), ""]
    else:
        out += ["**Not uploaded yet.** Check the [release page](" + RELEASE_URL + ") later.", ""]
    out += ["## Install", "",
            "Download the APK on your Android device, open it and allow installing from this source. "
            "The APKs are debug-signed test builds.", ""]
    out += more_apps(slug)
    return "\n".join(out) + "\n"


def readme(table):
    out = ["# APK Studio · pixenwave", "",
           "Android apps by pixenwave. Every app has its own page; all APKs are on the "
           f"[release page]({RELEASE_URL}).", "",
           "Tip: install [Hangar](apps/hangar.md) first. It opens all apps below, installs the ones you "
           "are missing and keeps them up to date.", "",
           "| App | What it is | Version | Download |", "|---|---|---|---|"]
    for app, vers in table:
        slug, name, _, _, desc = app
        if vers:
            ver, dl = vers[0][1], f"[APK]({vers[0][3]})"
        else:
            ver, dl = "–", "coming soon"
        out.append(f"| [{name}](apps/{slug}.md) | {desc} | {ver} | {dl} |")
    out += ["", "_Pages are generated by `scripts/make_pages.py` from the release assets._", ""]
    return "\n".join(out)


def main():
    root = Path(__file__).resolve().parent.parent
    assets = fetch_assets()
    (root / "apps").mkdir(exist_ok=True)
    table = []
    for app in APPS:
        vers = versions_for(app, assets)
        (root / "apps" / f"{app[0]}.md").write_text(page(app, vers), encoding="utf-8")
        table.append((app, vers))
    (root / "README.md").write_text(readme(table), encoding="utf-8")
    print("\n".join(f"{a[1]}: {v[0][1] if v else '-'}" for a, v in table))


if __name__ == "__main__":
    main()
