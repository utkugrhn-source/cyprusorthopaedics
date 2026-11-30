import type { Lang } from "@/lib/site";
import { GROWTH, type GrowthMeasure, type GrowthSex } from "@/lib/growthData";
import { GROWTH_SOURCE, growthNum, monotonePath, spread, type GrowthUi, type Pt } from "@/lib/growthCharts";

/**
 * Growth (percentile) charts for the article "child-height": height-for-age and weight-for-age, girls and boys, birth to 18 years.
 * Redrawn from the published percentile tables in lib/growthData.ts; no image is copied. Rendered on the server as inline SVG, no client JavaScript.
 * One SVG per chart serves phone and desktop; on a phone every second tick label is hidden.
 * The age axis always runs left to right, also on the right-to-left Persian page; only the words follow the page.
 * scripts/check_growth_charts.py reads the built page back and compares every curve point with the data.
 */

const AGES = GROWTH.ages.map(Number);
const X_MAX = 18;
/** y range and grid step, the same for girls and boys so the two charts of a measure can be compared by eye. */
const AXIS: Record<GrowthMeasure, { min: number; max: number; step: number }> = { height: { min: 40, max: 200, step: 10 }, weight: { min: 0, max: 100, step: 10 } };
/** Two tones from the site's palette; the curves are told apart by the percentile labels at their ends, not by colour. */
const TONE: Record<GrowthSex, string> = { girl: "#007A80", boy: "#06363B" };
/** Smallest distance between two percentile labels, as a share of the plot's height (about 12.5px of the 360px phone plot). */
const LABEL_GAP = 0.035;

const CHARTS: { key: keyof GrowthUi["charts"]; measure: GrowthMeasure; sex: GrowthSex }[] = [
  { key: "heightGirl", measure: "height", sex: "girl" },
  { key: "heightBoy", measure: "height", sex: "boy" },
  { key: "weightGirl", measure: "weight", sex: "girl" },
  { key: "weightBoy", measure: "weight", sex: "boy" },
];

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const r2 = (n: number) => Math.round(n * 100) / 100;
const pct = (n: number) => `${Math.round(n * 1e5) / 1e3}%`;

function ageLabel(i: number, lang: Lang, t: GrowthUi) {
  const a = AGES[i];
  if (a === 0) return t.birth;
  if (a < 2) return fill(t.months, { n: growthNum(a * 12, lang) });
  return fill(t.years(a), { n: growthNum(GROWTH.ages[i], lang) });
}

/**
 * One chart. The SVG's own coordinates are the data's: x is age in years, y is centimetres or kilograms (a flip puts the larger value on top),
 * so every curve passes through the table's numbers as they are written, and the plot can be stretched to any width without redrawing.
 * Lines keep their thickness when stretched (non-scaling stroke). Tick labels and axis titles are HTML laid over the plot by percentage,
 * so their type stays the same size on a phone and on a desktop. The box is left-to-right in every language.
 */
function Chart({ lang, t, id, title, measure, sex }: { lang: Lang; t: GrowthUi; id: string; title: string; measure: GrowthMeasure; sex: GrowthSex }) {
  const ax = AXIS[measure], rows = GROWTH.values[measure][sex], tone = TONE[sex], span = ax.max - ax.min;
  const xs = Array.from({ length: X_MAX + 1 }, (_, i) => i);
  const ys = Array.from({ length: span / ax.step + 1 }, (_, i) => ax.min + i * ax.step);
  const top = (n: number) => (ax.max - n) / span; // share of the plot's height, from the top
  const curves = GROWTH.percentiles.map((p, j) => ({ p, pts: rows.map((r, i): Pt => [AGES[i], Number(r[j])]) }));
  // Percentile labels at the right-hand ends, moved apart where the curves end close together; a short tick joins each to its curve.
  const ends = curves.map((c) => c.pts[c.pts.length - 1][1]);
  const order = ends.map((n, j) => ({ y: top(n), j })).sort((a, b) => a.y - b.y);
  const placed = spread(order.map((o) => o.y), LABEL_GAP);
  const labelTop: number[] = []; order.forEach((o, k) => { labelTop[o.j] = placed[k]; });
  const rtl = lang === "fa" ? "rtl" : undefined;
  const line = { fill: "none", vectorEffect: "non-scaling-stroke" as const };
  return (
    <div dir="ltr" className="gc" style={{ fontWeight: 400, fontVariantNumeric: "tabular-nums" }} data-chart={`${measure}-${sex}`} data-min={ax.min} data-max={ax.max}>
      <div className="gc-plot">
        <svg viewBox={`0 0 ${X_MAX} ${span}`} preserveAspectRatio="none" role="img" aria-labelledby={`${id}-t ${id}-d`}>
          <title id={`${id}-t`}>{title}</title>
          <desc id={`${id}-d`}>{t.desc}</desc>
          <g transform={`translate(0,${ax.max}) scale(1,-1)`}>
            <rect x={0} y={ax.min} width={X_MAX} height={span} fill="#fff" />
            <path data-grid="x" d={xs.map((a) => `M${a},${ax.min}V${ax.max}`).join("")} stroke="#C5DDDE" strokeWidth={1} {...line} />
            <path data-grid="y" d={ys.map((n) => `M0,${n}H${X_MAX}`).join("")} stroke="#C5DDDE" strokeWidth={1} {...line} />
            <path d={`M0,${ax.max}V${ax.min}H${X_MAX}`} stroke="#4A6769" strokeWidth={1} {...line} />
            {curves.map((c) => <path key={c.p} data-p={c.p} d={monotonePath(c.pts)} stroke={tone} strokeWidth={c.p === 50 ? 2.6 : 1.2} strokeLinejoin="round" strokeLinecap="round" {...line} />)}
            <path data-leaders="" d={curves.map((c, j) => `M${X_MAX},${ends[j]}L${X_MAX + 0.3},${r2(ax.max - labelTop[j] * span)}`).join("")} stroke={tone} strokeWidth={0.8} {...line} />
          </g>
        </svg>
        <div aria-hidden="true" className="gc-labels">
          {xs.map((a) => <span key={a} data-lx={a} className={a % 2 ? "gc-x gc-alt" : "gc-x"} style={{ left: pct(a / X_MAX) }}>{growthNum(a, lang)}</span>)}
          {ys.map((n, i) => <span key={n} data-ly={n} className={i % 2 ? "gc-y gc-alt" : "gc-y"} style={{ top: pct(top(n)) }}>{growthNum(n, lang)}</span>)}
          {curves.map((c, j) => <span key={c.p} data-lp={c.p} className={c.p === 50 ? "gc-p gc-mid" : "gc-p"} style={{ top: pct(labelTop[j]) }}>{growthNum(c.p, lang)}</span>)}
          <span dir={rtl} className="gc-w gc-w-y">{measure === "height" ? t.axisHeight : t.axisWeight}</span>
          <span dir={rtl} className="gc-w gc-w-p">{t.percentile}</span>
          <span dir={rtl} className="gc-w gc-w-x">{t.axisAge}</span>
        </div>
      </div>
    </div>
  );
}

function Table({ lang, t, title, measure, sex }: { lang: Lang; t: GrowthUi; title: string; measure: GrowthMeasure; sex: GrowthSex }) {
  const rows = GROWTH.values[measure][sex];
  const unit = measure === "height" ? t.unitHeight : t.unitWeight;
  return (
    <details className="faq mt-2 border-y border-line">
      <summary style={{ paddingBlock: "1rem" }}><span style={{ fontWeight: 500 }}>{t.showTable}</span><span aria-hidden className="faq-mark" /></summary>
      {/* relative: keeps the visually hidden header words inside this box, so a wide table scrolls here and never widens the page */}
      <div className="relative overflow-x-auto pb-5">
        <table className="gc-table" data-table={`${measure}-${sex}`}>
          <caption>{fill(t.tableCaption, { title, unit })}</caption>
          <thead>
            <tr>
              <th scope="col">{t.age}</th>
              {GROWTH.percentiles.map((p) => <th key={p} scope="col"><span className="sr-only">{t.percentile} </span>{growthNum(p, lang)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th scope="row">{ageLabel(i, lang, t)}</th>
                {r.map((n, j) => <td key={j}>{growthNum(n, lang)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function GrowthCharts({ lang, t }: { lang: Lang; t: GrowthUi }) {
  return (
    <aside className="mt-8" aria-labelledby="gc-title" id="buyume-egrileri">
      <h3 id="gc-title" className="text-[1.2rem]" style={{ fontWeight: 500 }}>{t.title}</h3>
      <p className="body mt-2" style={{ fontWeight: 400 }}>{t.intro}</p>
      <p className="body mt-2" style={{ fontWeight: 400 }}>{t.caution} <sup><a href={`#src-${t.cautionSrc}`} className="link" style={{ fontWeight: 500 }}>[{t.cautionSrc}]</a></sup>. {t.inform}</p>
      <div className="mt-6 border-t border-line">
        {CHARTS.map((c, i) => {
          const title = t.charts[c.key], id = `gc-${c.measure}-${c.sex}`;
          return (
            <details key={c.key} className="faq border-b border-line" open={i === 0} id={id}>
              <summary><span className="text-[1.0625rem]" style={{ fontWeight: 500 }}>{title}</span><span aria-hidden className="faq-mark" /></summary>
              <figure className="pb-8">
                <Chart lang={lang} t={t} id={id} title={title} measure={c.measure} sex={c.sex} />
                <Table lang={lang} t={t} title={title} measure={c.measure} sex={c.sex} />
                <figcaption className="small mt-4 text-slate" style={{ fontWeight: 400 }}>
                  <span className="block">{fill(t.caption, { title })}</span>
                  <span className="mt-2 block">{t.source}: <span dir="ltr">{GROWTH_SOURCE.authors} {t.etAl} {GROWTH_SOURCE.rest} DOI <a className="link" href={`https://doi.org/${GROWTH_SOURCE.doi}`} rel="noopener nofollow">{GROWTH_SOURCE.doi}</a>.</span> {t.redrawn}{c.measure === "height" ? ` ${t.measured}` : ""}</span>
                </figcaption>
              </figure>
            </details>
          );
        })}
      </div>
    </aside>
  );
}
