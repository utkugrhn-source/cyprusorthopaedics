import type { Lang } from "@/lib/site";
import { MOTOR_REF, MOTOR_WINDOWS, MOTOR_X_MAX, type MotorUi } from "@/lib/motorWindows";
import { growthNum } from "@/lib/growthCharts";

/**
 * WHO windows of achievement for six gross motor milestones (article "baby-walking"), as horizontal range bars on a 0–18 month axis.
 * An original drawing from the study's numbers (lib/motorWindows.ts); it copies neither WHO's chart nor any other published form.
 * Rendered on the server as inline SVG with no client JavaScript, so it shows with JavaScript off and in the raw HTML.
 * The SVG's own coordinates are the data's (x = months, one unit of y per row) and it stretches to any width; lines keep their thickness.
 * Words and numbers are HTML laid over the plot, so their size does not change with the width.
 * Nothing is marked inside a bar: the study marks no mean or median within a window.
 * The age axis runs left to right in every language, also on the right-to-left Persian page; only the words follow the page.
 * scripts/check_motor_windows.py reads the built page back and compares every bar, label and table cell with the source numbers.
 */

const ROWS = MOTOR_WINDOWS.length;
const TICKS = Array.from({ length: MOTOR_X_MAX / 2 + 1 }, (_, i) => i * 2);
/** Bar position inside its row, in row units: the upper part of each row holds the label. */
const BAR_Y = 0.62, BAR_H = 0.26;
const pct = (n: number) => `${Math.round(n * 1e5) / 1e3}%`;
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

export default function MotorWindows({ lang, t }: { lang: Lang; t: MotorUi }) {
  const rtl = lang === "fa" ? "rtl" : undefined;
  const range = (lo: string, hi: string) => fill(t.range, { a: growthNum(lo, lang), b: growthNum(hi, lang) });
  const [srcHead, srcTail] = t.source.split(MOTOR_REF);
  const line = { fill: "none", vectorEffect: "non-scaling-stroke" as const };
  return (
    <figure className="mt-8" id="motor-pencereleri" aria-labelledby="mw-title">
      <p id="mw-title" className="text-[1.0625rem]" style={{ fontWeight: 500 }}>{t.title}</p>
      <div dir="ltr" className="mw" data-motor-chart="">
        <div className="mw-plot">
          <svg viewBox={`0 0 ${MOTOR_X_MAX} ${ROWS}`} preserveAspectRatio="none" role="img" aria-labelledby="mw-title mw-desc">
            <desc id="mw-desc">{t.desc}</desc>
            <rect x={0} y={0} width={MOTOR_X_MAX} height={ROWS} fill="#fff" />
            <path data-grid="" d={TICKS.map((m) => `M${m},0V${ROWS}`).join("")} stroke="#C5DDDE" strokeWidth={1} {...line} />
            <path d={`M0,0V${ROWS}H${MOTOR_X_MAX}`} stroke="#4A6769" strokeWidth={1} {...line} />
            {MOTOR_WINDOWS.map((w, i) => (
              <rect key={w.key} data-bar={w.key} data-lo={w.lo} data-hi={w.hi} x={w.lo} y={i + BAR_Y} width={Math.round((Number(w.hi) - Number(w.lo)) * 10) / 10} height={BAR_H} fill="#007A80" />
            ))}
          </svg>
          <div className="mw-labels">
            {MOTOR_WINDOWS.map((w, i) => (
              <span key={w.key} data-label={w.key} dir={rtl} className="mw-row" style={{ top: pct(i / ROWS) }}>
                <span style={{ fontWeight: 500 }}>{t.names[w.key]}</span><span className="mw-sep" aria-hidden="true"> · </span><span className="mw-range">{range(w.lo, w.hi)}</span>
              </span>
            ))}
            {TICKS.map((m) => <span key={m} aria-hidden="true" data-lx={m} className="mw-x" style={{ left: pct(m / MOTOR_X_MAX) }}>{growthNum(m, lang)}</span>)}
            <span aria-hidden="true" dir={rtl} className="mw-axis">{t.axis}</span>
          </div>
        </div>
      </div>
      <details className="faq border-y border-line">
        <summary style={{ paddingBlock: "1rem" }}><span style={{ fontWeight: 500 }}>{t.showTable}</span><span aria-hidden className="faq-mark" /></summary>
        <div className="relative overflow-x-auto pb-5">
          <table className="gc-table mw-table" data-motor-table="">
            <caption>{t.tableCaption}</caption>
            <thead><tr><th scope="col">{t.colMilestone}</th><th scope="col">{t.colLo}</th><th scope="col">{t.colHi}</th></tr></thead>
            <tbody>
              {MOTOR_WINDOWS.map((w) => (
                <tr key={w.key} data-row={w.key}><th scope="row">{t.names[w.key]}</th><td>{growthNum(w.lo, lang)}</td><td>{growthNum(w.hi, lang)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <figcaption className="small mt-4 text-slate" style={{ fontWeight: 400 }}>
        <span className="block">{t.caption}</span>
        <span className="mt-2 block">{srcHead}<span dir="ltr">{MOTOR_REF}</span>{srcTail}</span>
      </figcaption>
    </figure>
  );
}
