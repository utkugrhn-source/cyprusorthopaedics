import type { Lang } from "@/lib/site";

/**
 * Target (mid-parental) height, exactly as the article "child-height" gives it:
 * boy (father + mother + 13) / 2, girl (father + mother − 13) / 2, in centimetres,
 * shown with the two ranges the article cites (±8.5 cm [1], ±10.2 cm [2]).
 * Pure functions, no network, no storage: the calculator runs in the browser only.
 */
export type Sex = "girl" | "boy";
export const HEIGHT_MIN = 120;
export const HEIGHT_MAX = 220;
export const RANGES = [{ pm: 8.5, src: 1 }, { pm: 10.2, src: 2 }] as const;

/** Persian (۰–۹) and Arabic-Indic (٠–٩) digits and their decimal marks, read as Latin ones. */
const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[٫,،]/g, ".");

export type Parsed = { ok: true; value: number } | { ok: false; error: "empty" | "number" | "range" };
/** A height typed by the reader: whole centimetres or one decimal, comma or point, Latin or Persian digits. */
export function parseHeight(raw: string): Parsed {
  const s = toLatin(raw).replace(/\s+/g, "");
  if (!s) return { ok: false, error: "empty" };
  if (!/^\d{1,3}(\.\d)?$/.test(s)) return { ok: false, error: "number" };
  const value = Number(s);
  if (value < HEIGHT_MIN || value > HEIGHT_MAX) return { ok: false, error: "range" };
  return { ok: true, value };
}

/** Nearest half centimetre: the formula itself gives halves for whole-centimetre heights, and nothing finer is meaningful. */
export const half = (x: number) => Math.round(x * 2) / 2;

export type Target = { target: number; ranges: { pm: number; src: number; low: number; high: number }[] };
export function targetHeight(sex: Sex, mother: number, father: number): Target {
  const target = half((father + mother + (sex === "boy" ? 13 : -13)) / 2);
  return { target, ranges: RANGES.map((r) => ({ ...r, low: half(target - r.pm), high: half(target + r.pm) })) };
}

/** 179 → "179", 170.5 → "170,5" (tr, ru), "170.5" (en), "۱۷۰٫۵" (fa). */
export function fmtCm(n: number, lang: Lang): string {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(1);
  if (lang === "en") return s;
  if (lang === "fa") return s.replace(".", "٫").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  return s.replace(".", ",");
}
