#!/usr/bin/env python3
"""Usage: check_motor_windows.py [.next/server/app]  — reads the four built "baby-walking" pages back and checks the WHO motor windows chart.

The expected numbers are written here once more, on purpose, from the source itself (WHO Multicentre Growth Reference Study Group,
Acta Paediatr Suppl 2006;450:86–95, abstract; PMID 16817682), not imported from lib/motorWindows.ts, so a slip in either place shows.
Checks, per language: each bar starts and ends at the source's months; nothing else is drawn inside the plot (no mean or median mark);
the six labels, the table cells and the article's own list carry the same numbers in the page's digits; the chart sits right after the list;
the source line is present; the word "Denver" appears nowhere.
"""
import re, sys, os, html
APP = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".next", "server", "app")
SOURCE = [("sit", 3.8, 9.2), ("standAssist", 4.8, 11.4), ("crawl", 5.2, 13.5), ("walkAssist", 5.9, 13.7), ("standAlone", 6.9, 16.9), ("walkAlone", 8.2, 17.6)]
PAGES = {"tr": "tr/blog/bebegim-ne-zaman-yurur.html", "en": "en/blog/when-will-my-baby-walk.html", "ru": "ru/blog/kogda-malysh-nachnet-khodit.html", "fa": "fa/blog/sen-rah-raftan-koodak.html"}
FA = "۰۱۲۳۴۵۶۷۸۹"
def written(x: float, lang: str) -> str:
    s = f"{x:.1f}"
    if lang == "fa": return "".join(FA[int(c)] if c.isdigit() else "٫" for c in s)
    return s.replace(".", ",") if lang in ("tr", "ru") else s

ok = True
for lang, rel in PAGES.items():
    errs = []
    page = open(os.path.join(APP, rel), encoding="utf-8").read()
    body = re.sub(r"<script.*?</script>", "", page, flags=re.S)  # visible HTML only, without the page data Next.js repeats in scripts
    fig = re.search(r'<figure[^>]*id="motor-pencereleri".*?</figure>', body, re.S)
    if not fig: print(lang, "chart missing"); ok = False; continue
    f = fig.group(0)
    svg = re.search(r"<svg.*?</svg>", f, re.S).group(0)
    rects = re.findall(r"<rect([^>]*)/?>", svg)
    bars = [r for r in rects if "data-bar" in r]
    if len(rects) != len(bars) + 1: errs.append(f"unexpected shapes in plot: {len(rects)} rects")
    if re.search(r"<(circle|line|polyline|polygon|text|ellipse)\b", svg): errs.append("extra mark inside plot")
    if len(re.findall(r"<path", svg)) != 2: errs.append("expected only grid and axis paths")
    got = []
    for r in bars:
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', r))
        got.append((a["data-bar"], float(a["x"]), round(float(a["x"]) + float(a["width"]), 6), float(a["y"]), a["data-lo"], a["data-hi"]))
    if [g[0] for g in got] != [s[0] for s in SOURCE]: errs.append("bar order differs")
    for (k, lo, hi), g in zip(SOURCE, got):
        if g[1] != lo or abs(g[2] - hi) > 1e-9: errs.append(f"{k}: bar {g[1]}–{g[2]} vs source {lo}–{hi}")
        if (float(g[4]), float(g[5])) != (lo, hi): errs.append(f"{k}: data attributes differ")
    ys = [g[3] for g in got]
    if ys != sorted(ys) or len(set(ys)) != 6: errs.append("rows overlap or out of order")
    vb = re.search(r'viewBox="0 0 (\d+) (\d+)"', svg).groups()
    if vb != ("18", "6"): errs.append(f"axis not 0–18 months: viewBox {vb}")
    # labels over the plot
    labels = re.findall(r'data-label="(\w+)"[^>]*>(.*?)</span></span>', f, re.S)
    for (k, lo, hi), (lk, ltxt) in zip(SOURCE, labels):
        t = html.unescape(re.sub(r"<[^>]+>", "", ltxt))
        if lk != k or written(lo, lang) not in t or written(hi, lang) not in t: errs.append(f"label {k}: {t!r}")
    if len(labels) != 6: errs.append(f"{len(labels)} labels")
    ticks = re.findall(r'data-lx="(\d+)"', f)
    if ticks != [str(i) for i in range(0, 19, 2)]: errs.append(f"ticks {ticks}")
    # table
    rows = re.findall(r'<tr data-row="(\w+)"><th scope="row">.*?</th><td>(.*?)</td><td>(.*?)</td></tr>', f)
    for (k, lo, hi), (rk, a, b) in zip(SOURCE, rows):
        if rk != k or a != written(lo, lang) or b != written(hi, lang): errs.append(f"table {k}: {a}, {b}")
    if len(rows) != 6: errs.append(f"{len(rows)} table rows")
    # the article's own list, just before the chart
    before = body[:fig.start()]
    ul = list(re.finditer(r"<ul[^>]*>(.*?)</ul>", before, re.S))[-1]
    if re.sub(r"<!--.*?-->|\s", "", before[ul.end():]): errs.append("chart is not right after the list: " + before[ul.end():][:80])
    items = [html.unescape(re.sub(r"<[^>]+>", "", x)) for x in re.findall(r"<li[^>]*>(.*?)</li>", ul.group(1), re.S)]
    for (k, lo, hi), it in zip(SOURCE, items):
        if written(lo, lang) not in it or written(hi, lang) not in it: errs.append(f"list item {k}: {it!r}")
    if len(items) != 6: errs.append(f"list has {len(items)} items")
    if "Acta Paediatr Suppl 2006;450:86–95" not in f: errs.append("source line missing")
    if "denver" in page.lower(): errs.append("'Denver' found")
    if lang == "fa":
        text = html.unescape(re.sub(r"<[^>]+>", " ", f)).replace("WHO Multicentre Growth Reference Study Group. WHO Motor Development Study: windows of achievement for six gross motor development milestones. Acta Paediatr Suppl 2006;450:86–95.", "")
        if re.search(r"[0-9]", text): errs.append("Latin digits in Persian chart text: " + ", ".join(sorted(set(re.findall(r".{0,8}[0-9].{0,4}", text)))))
    print(lang, "OK" if not errs else "ERRORS: " + "; ".join(errs)); ok = ok and not errs
sys.exit(0 if ok else 1)
