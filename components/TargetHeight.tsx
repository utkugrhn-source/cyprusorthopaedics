"use client";
import { useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/lib/site";
import { parseHeight, targetHeight, fmtCm, type Sex, type Target } from "@/lib/targetHeight";

export type TargetHeightUi = {
  title: string; intro: string; sex: string; girl: string; boy: string; mother: string; father: string; hint: string; submit: string;
  errSex: string; errEmpty: string; errNumber: string; errRange: string;
  result: string; value: string; range: string; ranges: [string, string]; within: string; notes: string[]; rounding: string; privacy: string; noscript: string;
};
type Errors = { sex?: string; mother?: string; father?: string };

const Src = ({ n }: { n: number }) => <sup><a href={`#src-${n}`} className="link" style={{ fontWeight: 500 }}>[{n}]</a></sup>;

/**
 * Target-height calculator for the article "child-height". It applies the article's own formula and shows the two ranges the article cites.
 * Everything happens in the browser: nothing is sent, stored, written to the URL or reported to analytics.
 * Without JavaScript the form is hidden and a sentence points back to the formula above.
 */
export default function TargetHeight({ lang, t }: { lang: Lang; t: TargetHeightUi }) {
  const [sex, setSex] = useState<Sex | "">("");
  const [mother, setMother] = useState("");
  const [father, setFather] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [res, setRes] = useState<Target | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const msg = (e: "empty" | "number" | "range") => (e === "empty" ? t.errEmpty : e === "number" ? t.errNumber : t.errRange);
  function submit(ev: FormEvent) {
    ev.preventDefault();
    const m = parseHeight(mother), f = parseHeight(father);
    const e: Errors = {};
    if (!sex) e.sex = t.errSex;
    if (!m.ok) e.mother = msg(m.error);
    if (!f.ok) e.father = msg(f.error);
    setErrors(e);
    if (sex && m.ok && f.ok) { setRes(targetHeight(sex, m.value, f.value)); return; }
    setRes(null);
    const first = e.sex ? "th-girl" : e.mother ? "th-mother" : "th-father";
    form.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
  }
  /** Any edit makes the shown result stale, so it is taken away until the next calculation. */
  const edit = (k: keyof Errors) => { setRes(null); setErrors((e) => ({ ...e, [k]: undefined })); };
  const field = "mt-2 block w-full rounded-xl border border-slate bg-white px-4 py-3 text-[1.0625rem] text-deep";
  const err = "small mt-2 text-[#9B1C1C]";
  const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

  return (
    <aside className="mt-8 rounded-2xl bg-mist p-6 md:p-8" aria-labelledby="th-title">
      <h3 id="th-title" className="text-[1.2rem]" style={{ fontWeight: 500 }}>{t.title}</h3>
      <p className="body mt-2" style={{ fontWeight: 400 }}>{t.intro}</p>
      <noscript>
        <style>{".th-form{display:none}"}</style>
        <p className="body mt-4" style={{ fontWeight: 400 }}>{t.noscript}</p>
      </noscript>
      <form ref={form} className="th-form mt-6" onSubmit={submit} noValidate>
        <fieldset aria-describedby={errors.sex ? "th-sex-err" : undefined}>
          <legend style={{ fontWeight: 500 }}>{t.sex}</legend>
          <div className="mt-2 flex flex-wrap gap-x-8 gap-y-2">
            {(["girl", "boy"] as const).map((s) => (
              <label key={s} htmlFor={`th-${s}`} className="inline-flex cursor-pointer items-center gap-2 py-2" style={{ fontWeight: 400 }}>
                <input id={`th-${s}`} type="radio" name="th-sex" value={s} checked={sex === s} onChange={() => { setSex(s); edit("sex"); }} className="h-5 w-5 accent-[#06363B]" />
                <span>{t[s]}</span>
              </label>
            ))}
          </div>
          {errors.sex && <p id="th-sex-err" role="alert" className={err} style={{ fontWeight: 500 }}>{errors.sex}</p>}
        </fieldset>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {([["mother", mother, setMother], ["father", father, setFather]] as const).map(([k, v, set]) => (
            <div key={k}>
              <label htmlFor={`th-${k}`} style={{ fontWeight: 500 }}>{t[k]}</label>
              <input
                id={`th-${k}`} name={`th-${k}`} type="text" inputMode="decimal" autoComplete="off" maxLength={6} value={v}
                onChange={(e) => { set(e.target.value); edit(k); }}
                aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `th-${k}-err th-hint` : "th-hint"}
                className={field}
              />
              {errors[k] && <p id={`th-${k}-err`} role="alert" className={err} style={{ fontWeight: 500 }}>{errors[k]}</p>}
            </div>
          ))}
        </div>
        <p id="th-hint" className="small mt-3 text-slate" style={{ fontWeight: 400 }}>{t.hint}</p>
        <button type="submit" className="btn-turq mt-5">{t.submit}</button>
      </form>
      <div aria-live="polite">
        {res && (
          <div className="mt-6 border-t border-line pt-6">
            <p className="small text-slate" style={{ fontWeight: 500 }}>{t.result}</p>
            <p className="h3 mt-1">{fill(t.value, { n: fmtCm(res.target, lang) })}</p>
            <dl className="mt-5">
              {res.ranges.map((r, i) => (
                <div key={r.src} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-3">
                  <dt style={{ fontWeight: 400 }}>{t.ranges[i]} <Src n={r.src} /></dt>
                  <dd style={{ fontWeight: 500 }}>{fill(t.range, { a: fmtCm(r.low, lang), b: fmtCm(r.high, lang) })}</dd>
                </div>
              ))}
            </dl>
            <p className="small mt-2 text-slate" style={{ fontWeight: 400 }}>{t.within} <Src n={1} /><Src n={2} /> {t.rounding}</p>
          </div>
        )}
      </div>
      <ul className="small mt-6 list-disc space-y-1 border-t border-line ps-5 pt-5" style={{ fontWeight: 400 }}>
        {t.notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <p className="small mt-4 text-slate" style={{ fontWeight: 400 }}>{t.privacy}</p>
    </aside>
  );
}
