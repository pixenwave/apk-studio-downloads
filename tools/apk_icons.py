# Regenerate site icons: python tools/apk_icons.py icons slug=path/to/App.apk ... (needs: pip install androguard)
# usage: icons.py OUTDIR slug=apkpath ...  -> OUTDIR/slug.svg or slug.png
import sys, re, base64, os
import xml.etree.ElementTree as ET
from androguard.core.apk import APK
from androguard.core.axml import AXMLPrinter
from loguru import logger; logger.remove()
A = "{http://schemas.android.com/apk/res/android}"

def color(c):
    c = c.strip()
    if c.startswith("#"):
        h = c[1:]
        if len(h) == 3: h = "".join(x*2 for x in h); a = 1
        if len(h) == 4: h = "".join(x*2 for x in h)
        if len(h) == 8: a = int(h[:2], 16) / 255; h = h[2:]
        else: a = 1
        return "#" + h, a
    return None, 1

class Ctx:
    def __init__(s, apk):
        s.apk = apk; s.arsc = apk.get_android_resources()
    def resolve(s, ref):
        """'@7F010006' -> ('color', '#..') | ('file', path)"""
        if not ref or not ref.startswith("@"): return ("color", ref) if ref and ref.startswith("#") else (None, None)
        if ref.startswith("@android:"):  # framework colors
            return ("color", {"0106000B": "#FFFFFFFF", "0106000C": "#FF000000", "0106000D": "#00000000"}.get(ref[9:].upper(), "#FF000000"))
        rid = int(ref[1:], 16)
        try: cfgs = s.arsc.get_resolved_res_configs(rid)
        except Exception: return (None, None)
        best = None
        for cfg, val in cfgs:
            v = str(val)
            if v.startswith("#"): return ("color", v)
            if v.startswith("@"): return s.resolve(v)
            if v.startswith("res/"):
                d = cfg.get_density() if hasattr(cfg, "get_density") else 0
                if best is None or (d or 0) > best[0]: best = (d or 0, v)
        return ("file", best[1]) if best else (None, None)
    def xml(s, path):
        return ET.fromstring(AXMLPrinter(s.apk.get_file(path)).get_xml())
    def attr_color(s, v):
        if not v: return None, 1
        if v.startswith("@"):
            k, val = s.resolve(v)
            if k == "color": return color(val)
            return None, 1
        return color(v)

def num(v, d=0.0):
    if v is None: return d
    return float(re.sub(r"[a-z]+$", "", v))

def vector_svg_inner(ctx, root):
    out = []
    def walk(el):
        for ch in el:
            tag = ch.tag
            if tag == "group":
                tx, ty = num(ch.get(A+"translateX")), num(ch.get(A+"translateY"))
                sx, sy = num(ch.get(A+"scaleX"), 1), num(ch.get(A+"scaleY"), 1)
                rot = num(ch.get(A+"rotation")); px, py = num(ch.get(A+"pivotX")), num(ch.get(A+"pivotY"))
                tr = f"translate({tx+px} {ty+py}) rotate({rot}) scale({sx} {sy}) translate({-px} {-py})"
                out.append(f'<g transform="{tr}">'); walk(ch); out.append("</g>")
            elif tag == "path":
                d = ch.get(A+"pathData")
                if not d: continue
                fc, fa = ctx.attr_color(ch.get(A+"fillColor"))
                sc, sa = ctx.attr_color(ch.get(A+"strokeColor"))
                fa *= num(ch.get(A+"fillAlpha"), 1); sa *= num(ch.get(A+"strokeAlpha"), 1)
                ft = "evenodd" if (ch.get(A+"fillType") in ("evenOdd", "1")) else "nonzero"
                at = f'd="{d}" fill="{fc or "none"}" fill-opacity="{fa:.3f}" fill-rule="{ft}"'
                if sc:
                    at += f' stroke="{sc}" stroke-opacity="{sa:.3f}" stroke-width="{num(ch.get(A+"strokeWidth"), 0)}"'
                    cap = ch.get(A+"strokeLineCap"); join = ch.get(A+"strokeLineJoin")
                    caps = {"0":"butt","1":"round","2":"square"}; joins = {"0":"miter","1":"round","2":"bevel"}
                    if cap: at += f' stroke-linecap="{caps.get(cap, cap)}"'
                    if join: at += f' stroke-linejoin="{joins.get(join, join)}"'
                out.append(f"<path {at}/>")
    walk(root)
    return "".join(out)

def layer(ctx, ref, size):
    """Return SVG fragment drawing a layer into a 0..size box."""
    kind, val = ctx.resolve(ref) if ref and ref.startswith("@") else (("color", ref) if ref else (None, None))
    if kind == "color":
        c, a = color(val); return f'<rect width="{size}" height="{size}" fill="{c}" fill-opacity="{a:.3f}"/>'
    if kind != "file": return ""
    if val.endswith(".xml"):
        root = ctx.xml(val)
        if root.tag == "vector":
            vw, vh = num(root.get(A+"viewportWidth"), size), num(root.get(A+"viewportHeight"), size)
            return f'<svg width="{size}" height="{size}" viewBox="0 0 {vw} {vh}" preserveAspectRatio="none">{vector_svg_inner(ctx, root)}</svg>'
        if root.tag == "inset":
            return layer(ctx, root.get(A+"drawable"), size)
        if root.tag == "shape":
            for ch in root:
                if ch.tag == "gradient":
                    import math
                    c1, a1 = ctx.attr_color(ch.get(A+"startColor")); c2, a2 = ctx.attr_color(ch.get(A+"endColor"))
                    ang = math.radians(num(ch.get(A+"angle"), 0)); dx, dy = math.cos(ang) / 2, -math.sin(ang) / 2
                    gid = "g%d" % abs(hash(ref))
                    return (f'<defs><linearGradient id="{gid}" x1="{0.5-dx:.3f}" y1="{0.5-dy:.3f}" x2="{0.5+dx:.3f}" y2="{0.5+dy:.3f}">'
                            f'<stop offset="0" stop-color="{c1}" stop-opacity="{a1:.3f}"/><stop offset="1" stop-color="{c2}" stop-opacity="{a2:.3f}"/></linearGradient></defs>'
                            f'<rect width="{size}" height="{size}" fill="url(#{gid})"/>')
                if ch.tag == "solid":
                    c, a = ctx.attr_color(ch.get(A+"color"))
                    if c: return f'<rect width="{size}" height="{size}" fill="{c}" fill-opacity="{a:.3f}"/>'
        return ""
    mime = "image/webp" if val.endswith(".webp") else "image/png"
    b = base64.b64encode(ctx.apk.get_file(val)).decode()
    return f'<image width="{size}" height="{size}" href="data:{mime};base64,{b}"/>'

def icon_svg(apkpath):
    apk = APK(apkpath); ctx = Ctx(apk)
    ic = apk.get_app_icon(max_dpi=65536)
    if not ic: return None, "no icon"
    clip = '<clipPath id="m"><rect x="18" y="18" width="72" height="72" rx="18"/></clipPath>'
    if ic.endswith(".xml"):
        root = ctx.xml(ic)
        if root.tag == "adaptive-icon":
            parts = []
            for ch in root:
                if ch.tag in ("background", "foreground"):
                    ref = ch.get(A+"drawable")
                    if ref: parts.append(layer(ctx, ref, 108))
                    elif len(ch): parts.append(f'<svg width="108" height="108" viewBox="0 0 108 108">{vector_svg_inner(ctx, ch[0])}</svg>')
            body = "".join(parts)
        else:
            body = layer(ctx, "@" + "x", 108) if False else ""
            if root.tag == "vector":
                vw, vh = num(root.get(A+"viewportWidth"), 108), num(root.get(A+"viewportHeight"), 108)
                body = f'<svg width="108" height="108" viewBox="0 0 {vw} {vh}">{vector_svg_inner(ctx, root)}</svg>'
                return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="96" height="96">'
                        f'<defs><clipPath id="m"><rect width="108" height="108" rx="27"/></clipPath></defs><g clip-path="url(#m)">{body}</g></svg>'), ic
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72" width="96" height="96">'
                f'<defs>{clip}</defs><g clip-path="url(#m)">{body}</g></svg>'), ic
    mime = "image/webp" if ic.endswith(".webp") else "image/png"
    b = base64.b64encode(apk.get_file(ic)).decode()
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">'
            f'<image width="96" height="96" href="data:{mime};base64,{b}"/></svg>'), ic

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for arg in sys.argv[2:]:
    slug, path = arg.split("=", 1)
    try:
        svg, src = icon_svg(path)
        if svg:
            open(os.path.join(out, slug + ".svg"), "w").write(svg); print("ok", slug, src, len(svg))
        else: print("none", slug, src)
    except Exception as e:
        print("fail", slug, repr(e))
