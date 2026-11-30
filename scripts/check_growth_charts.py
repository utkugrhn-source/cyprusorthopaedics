#!/usr/bin/env python3
"""Reads the built pages of the article "child-height" back and checks the growth charts against content/data/neyzi2015-*.csv.

Usage: check_growth_charts.py   (after `next build`; reads .next/server/app/<lang>/blog/<slug>.html for tr, en, ru, fa)

For every language and every chart it checks that
 1. each curve's path passes through the table's values: the path's own coordinates are age (years) and cm/kg, so its knots are compared as numbers, exactly;
 2. between two knots the curve stays inside the two values it joins (no overshoot) and age only moves forward; the curve starts at birth and ends at 18 (no extrapolation);
 3. the percentiles never touch or cross, at the table's ages and along the drawn curves;
 4. grid lines and tick labels sit where their numbers say (labels are placed by percentage of the plot; the grid shares the curves' coordinates);
 5. the HTML table under the chart holds the same numbers as the CSV, cell by cell.
"""
import csv, json, os, re, sys, html
from decimal import Decimal as D
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FILES = {"height": "neyzi2015-height.csv", "weight": "neyzi2015-weight.csv"}
SEX = {"kiz": "girl", "erkek": "boy"}
PCT = [3, 10, 25, 50, 75, 90, 97]
AXIS = {"height": (40, 200, 10), "weight": (0, 100, 10)}
FA = str.maketrans("۰۱۲۳۴۵۶۷۸۹٫", "0123456789.")
def plain(s, lang): return s.translate(FA) if lang == "fa" else s if lang == "en" else s.replace(",", ".")

src = {}
for m, name in FILES.items():
    for r in csv.DictReader(open(os.path.join(ROOT, "content", "data", name), encoding="utf-8")):
        src.setdefault(f"{m}-{SEX[r['cinsiyet']]}", []).append((r["yas_yil"], [r[f"P{p}"] for p in PCT]))

art = json.load(open(os.path.join(ROOT, "content", "blog", "child-height.json"), encoding="utf-8"))
errors, stats = [], {"knots": 0, "samples": 0, "cells": 0, "labels": 0, "charts": 0}
def err(*a): errors.append(" ".join(str(x) for x in a))
def bez(p0, p1, p2, p3, t): return tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t*t*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))
num = r"-?\d+(?:\.\d+)?"

for lang in ("tr", "en", "ru", "fa"):
    page = open(os.path.join(ROOT, ".next", "server", "app", lang, "blog", art["i18n"][lang]["slug"] + ".html"), encoding="utf-8").read()
    body = page[page.index('id="buyume-egrileri"'):]; body = body[:body.index("</aside>")]
    parts = re.split(r'(?=<details class="faq border-b border-line"[^>]*id="gc-)', body)[1:]
    if len(parts) != 4: err(lang, "expected 4 charts, found", len(parts))
    for part in parts:
        key = re.search(r'data-chart="([a-z-]+)"', part).group(1); measure = key.split("-")[0]; rows = src[key]; where = f"{lang} {key}"
        lo, hi, step = AXIS[measure]; stats["charts"] += 1
        if (int(re.search(r'data-min="(\d+)"', part).group(1)), int(re.search(r'data-max="(\d+)"', part).group(1))) != (lo, hi): err(where, "axis range differs")
        if not re.search(rf'<svg viewBox="0 0 18 {hi - lo}" preserveAspectRatio="none" role="img"', part): err(where, "viewBox is not the data range")
        if f'<g transform="translate(0,{hi}) scale(1,-1)">' not in part: err(where, "flip transform missing")
        if "<title" not in part or "<desc" not in part or "<figcaption" not in part: err(where, "title/desc/figcaption missing")
        # 1-3: curves
        curves = {}
        for p, d in re.findall(r'<path data-p="(\d+)" d="([^"]+)"', part):
            m0 = re.match(rf"M({num}),({num})", d); segs = re.findall(rf"C({num}),({num}) ({num}),({num}) ({num}),({num})", d)
            if "M" + "".join(f"C{a},{b} {c},{e} {f},{g}" for a, b, c, e, f, g in segs) != re.sub(rf"^M{num},{num}", "M", d): err(where, f"P{p}: path has commands other than M and C")
            knots = [(m0.group(1), m0.group(2))] + [(s[4], s[5]) for s in segs]
            j = PCT.index(int(p))
            if len(knots) != len(rows): err(where, f"P{p}: {len(knots)} knots for {len(rows)} table rows")
            for (kx, ky), (age, vals) in zip(knots, rows):
                stats["knots"] += 1
                if D(kx) != D(age) or D(ky) != D(vals[j]): err(where, f"P{p} at age {age}: path has ({kx}, {ky}), table has {vals[j]}")
            if D(knots[0][0]) != 0 or D(knots[-1][0]) != 18: err(where, f"P{p}: curve does not run from 0 to 18")
            pts, sampled = [(float(m0.group(1)), float(m0.group(2)))], []
            for s in segs:
                c1, c2, p1 = (float(s[0]), float(s[1])), (float(s[2]), float(s[3])), (float(s[4]), float(s[5])); p0 = pts[-1]
                ylo, yhi = min(p0[1], p1[1]) - 0.0051, max(p0[1], p1[1]) + 0.0051  # control points are rounded to 0.01
                prev = p0[0]; seg = []
                for k in range(1, 21):
                    x, y = bez(p0, c1, c2, p1, k / 20); stats["samples"] += 1; seg.append((x, y))
                    if not ylo <= y <= yhi: err(where, f"P{p}: overshoot between ages {p0[0]} and {p1[0]}: {y:.3f}")
                    if x <= prev: err(where, f"P{p}: age does not move forward between {p0[0]} and {p1[0]}")
                    prev = x
                sampled.append(seg); pts.append(p1)
            curves[int(p)] = sampled
        if sorted(curves) != PCT: err(where, "curves found:", sorted(curves))
        for age, vals in rows:
            if any(D(a) >= D(b) for a, b in zip(vals, vals[1:])): err(where, f"table percentiles not increasing at age {age}: {vals}")
        if sorted(curves) == PCT:
            for a, b in zip(PCT, PCT[1:]):
                for si, (sa, sb) in enumerate(zip(curves[a], curves[b])):
                    for (xa, ya), (xb, yb) in zip(sa, sb):
                        if abs(xa - xb) > 0.002: err(where, f"P{a}/P{b}: sample ages differ"); break
                        if ya >= yb: err(where, f"drawn curves P{a} and P{b} touch or cross near age {xa:.2f}")
        # 4: grid and labels
        gx = re.search(r'<path data-grid="x" d="([^"]+)"', part).group(1); gy = re.search(r'<path data-grid="y" d="([^"]+)"', part).group(1)
        if gx != "".join(f"M{a},{lo}V{hi}" for a in range(19)): err(where, "x grid is not one line per year from 0 to 18")
        if gy != "".join(f"M0,{n}H18" for n in range(lo, hi + 1, step)): err(where, "y grid is not one line per step")
        lx = re.findall(r'<span data-lx="(\d+)" class="[^"]*" style="left:([\d.]+)%">([^<]+)</span>', part)
        ly = re.findall(r'<span data-ly="(\d+)" class="[^"]*" style="top:([\d.]+)%">([^<]+)</span>', part)
        lp = re.findall(r'<span data-lp="(\d+)" class="[^"]*" style="top:([\d.]+)%">([^<]+)</span>', part)
        if [int(a) for a, _, _ in lx] != list(range(19)) or [int(a) for a, _, _ in ly] != list(range(lo, hi + 1, step)) or [int(a) for a, _, _ in lp] != PCT: err(where, "tick labels incomplete")
        for a, pos, text in lx:
            stats["labels"] += 1
            if abs(float(pos) - int(a) / 18 * 100) > 0.001 or plain(text, lang) != a: err(where, f"x label {a} misplaced or mislabelled: {pos}% '{text}'")
        for n, pos, text in ly:
            stats["labels"] += 1
            if abs(float(pos) - (hi - int(n)) / (hi - lo) * 100) > 0.001 or plain(text, lang) != n: err(where, f"y label {n} misplaced or mislabelled: {pos}% '{text}'")
        tops = [float(pos) for _, pos, _ in lp]
        for (p, pos, text), (_, vals) in zip(lp, [rows[-1]] * 7):
            stats["labels"] += 1
            if plain(text, lang) != p: err(where, f"percentile label {p} reads '{text}'")
        if any(a <= b for a, b in zip(tops, tops[1:])): err(where, "percentile labels are not in the order of the curves")
        if any(a - b < 3.49 for a, b in zip(tops, tops[1:])): err(where, "percentile labels closer than the set gap")
        true = [(hi - float(v)) / (hi - lo) * 100 for v in rows[-1][1]]
        if max(abs(a - b) for a, b in zip(tops, true)) > 6: err(where, "a percentile label sits far from its curve's end")
        # 5: table
        table = re.search(r'<table[^>]*data-table="' + key + r'".*?</table>', part, re.S).group(0)
        trs = re.findall(r"<tr>(.*?)</tr>", table[table.index("<tbody>"):], re.S)
        if len(trs) != len(rows): err(where, "table rows:", len(trs))
        for tr, (age, vals) in zip(trs, rows):
            tds = [plain(html.unescape(x), lang) for x in re.findall(r"<td>([^<]*)</td>", tr)]
            stats["cells"] += len(tds)
            if tds != vals: err(where, f"table row for age {age}: {tds} vs {vals}")
        head = [plain(x, lang) for x in re.findall(r"</span>([^<]+)</th>", table[:table.index("<tbody>")])]
        if head != [str(p) for p in PCT]: err(where, "table header:", head)

print(f"charts: {stats['charts']} (4 languages x 4); curve knots compared: {stats['knots']}; curve samples checked: {stats['samples']}; tick labels: {stats['labels']}; table cells compared: {stats['cells']}")
print("OK" if not errors else f"{len(errors)} ERRORS"); [print(" -", e) for e in errors[:40]]
sys.exit(1 if errors else 0)
