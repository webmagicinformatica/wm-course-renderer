#!/usr/bin/env python3
"""Builds assets/logos/ from the official source packages listed in spec.py.

    python3 -I tools/logos/build.py <extracted-sources-dir>

<extracted-sources-dir> holds one folder per source id (aws/, azure/, gcp/, gcp-legacy/, cncf/, simple-icons/, devicon/),
each the unzipped download named in spec.SOURCES. Files are copied byte for byte; the only changes are technical:
a viewBox is added when a file has none (so it scales), and a Simple Icons mark (black by default) gets its brand's
official colour from Simple Icons' data as the root fill (or stays black when that colour is too light for the tile).
"""
import json, os, re, sys, glob, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import spec  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "assets", "logos")


def resolve(src_dir, sid, p):
    base = os.path.join(src_dir, sid)
    if isinstance(p, tuple) and p[0] == "aws-svc":
        hits = glob.glob(os.path.join(base, "Architecture-Service-Icons_*", "Arch_*", "64", f"Arch_{p[1]}_64.svg"))
        return hits[0] if hits else None
    f = os.path.join(base, p)
    return f if os.path.isfile(f) else None


def lum(hexs):
    r, g, b = (int(hexs[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def main(src_dir):
    os.makedirs(OUT, exist_ok=True)
    si_data = {}
    sj = os.path.join(src_dir, "simple-icons", "package", "data", "simple-icons.json")
    if os.path.exists(sj):
        d = json.load(open(sj))
        for x in (d if isinstance(d, list) else d["icons"]):
            si_data[x.get("slug") or ""] = x
    entries, misses, seen_alias = [], [], {}
    for key, name, aliases, sid, p in spec.ENTRIES:
        f = resolve(src_dir, sid, p)
        if not f:
            misses.append((name, f"file not found in {sid}: {p}"))
            continue
        svg = open(f, encoding="utf-8").read()
        if "<script" in svg.lower() or "<foreignobject" in svg.lower():
            misses.append((name, "file has script or foreignObject; skipped"))
            continue
        head = re.search(r"<svg\b[^>]*>", svg).group(0)
        notes = []
        if "viewbox" not in head.lower():
            w = re.search(r'\bwidth="([\d.]+)(px)?"', head); h = re.search(r'\bheight="([\d.]+)(px)?"', head)
            if not (w and h): raise SystemExit(f"{key}: no viewBox and no numeric width/height")
            if w and h:
                svg = svg.replace(head, head[:-1].rstrip("/") + f' viewBox="0 0 {w.group(1)} {h.group(1)}">' if not head.endswith("/>") else head, 1)
                notes.append("viewBox added for scaling")
        entry = {"key": key, "name": name, "aliases": aliases, "file": f"{key}.svg", "source": sid,
                 "source_url": spec.SOURCES[sid]["url"],
                 "source_file": p[1] if isinstance(p, tuple) else p, "kind": spec.SOURCES[sid]["kind"]}
        if sid == "aws" and isinstance(p, tuple):
            entry["source_file"] = os.path.relpath(f, os.path.join(src_dir, sid))
        if sid == "simple-icons":
            slug = os.path.basename(p)[:-4]
            meta = si_data.get(slug, {})
            if not meta: raise SystemExit(f"no Simple Icons data for {slug}")
            hexs = meta["hex"]
            if meta.get("guidelines"): entry["guidelines"] = meta["guidelines"]
            if meta.get("source"): entry["brand_source"] = meta["source"]
            if key in spec.MONO: colour, why = "000000", "one-colour (black) version: the real logo has several colours"
            elif lum(hexs) > 0.75: colour, why = "000000", "black: the brand colour is too light for the light tile"
            else: colour, why = hexs, "brand colour from Simple Icons data"
            svg = re.sub(r"<svg\b", f'<svg fill="#{colour}"', svg, count=1)
            entry["colour"] = "#" + colour
            notes.append(why)
        if notes: entry["notes"] = notes
        for a in aliases:
            k = a.lstrip("=").lower()
            if k in seen_alias and seen_alias[k] != key:
                raise SystemExit(f"alias {a!r} used by {seen_alias[k]} and {key}")
            seen_alias[k] = key
        open(os.path.join(OUT, entry["file"]), "w", encoding="utf-8").write(svg)
        entry["sha256"] = hashlib.sha256(svg.encode()).hexdigest()[:16]
        entries.append(entry)
    keep = {e["file"] for e in entries}
    for f in os.listdir(OUT):
        if f.endswith(".svg") and f not in keep: os.remove(os.path.join(OUT, f))
    allmiss = [{"product": n, "why": w} for n, w in spec.MISSES + misses]
    json.dump({"_about": "Real product logos for lesson videos. Built by tools/logos/build.py from official sources; never drawn. See LICENSES.md.",
               "sources": spec.SOURCES, "logos": entries, "misses": allmiss}, open(os.path.join(OUT, "index.json"), "w"), indent=1, ensure_ascii=False)
    write_licenses(entries, allmiss)
    print(f"{len(entries)} logos, {len(allmiss)} misses")
    for m in misses: print("miss:", m)


def write_licenses(entries, misses):
    L = ["# Product logos: sources and terms", "",
         "Every file in this folder comes from the source named below: the vendors' own icon kits (AWS, Azure, Google Cloud),",
         "the CNCF's official project artwork and, where no vendor kit file was found, Simple Icons (one-colour SVGs of",
         "brand marks taken from each brand's own assets) and devicon (community-maintained SVGs of product logos).",
         "Files are unmodified apart from scaling metadata (a missing `viewBox`) and, for Simple Icons marks, a fill:",
         "the brand colour Simple Icons records, or black for marks whose real logo has several colours.",
         "No logo here was drawn, traced, recoloured into a new design or AI-generated (owner, 22 Dec 2026).",
         "Product names and logos are trademarks of their owners; they are shown only to identify the product a lesson teaches.", "",
         "Rebuild: download the packages below, unzip each into `<dir>/<source id>/`, run `python3 -I tools/logos/build.py <dir>`.", "",
         "## Sources", ""]
    for sid, s in spec.SOURCES.items():
        n = sum(1 for e in entries if e["source"] == sid)
        L += [f"### {s['name']} (`{sid}`, {n} files)", "", f"- Page: {s['url']}", f"- Download: {s['download']}", f"- Terms: {s['terms']}", ""]
    L += ["## Files", "", "| File | Product | Source | Source file |", "|---|---|---|---|"]
    for e in entries:
        L.append(f"| `{e['file']}` | {e['name']} | {e['source']} | `{e['source_file']}` |")
    L += ["", "## Not included (no official file found)", ""] + [f"- {m['product']}: {m['why']}" for m in misses]
    open(os.path.join(OUT, "LICENSES.md"), "w").write("\n".join(L) + "\n")


if __name__ == "__main__":
    main(sys.argv[1])
