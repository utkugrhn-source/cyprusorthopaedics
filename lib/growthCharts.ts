import type { Lang } from "@/lib/site";

/**
 * Interface text of the growth charts (components/GrowthCharts.tsx) in the article "child-height".
 * The charts are redrawn from published percentile tables (lib/growthData.ts). The text describes the charts and restates the article;
 * it makes no diagnostic statement and names no threshold. Russian and Persian terms follow the article's own translation
 * (growth curve: «кривая роста» / «منحنی رشد»; percentile: «перцентиль» / «صدک»).
 */
export type GrowthUi = {
  title: string; intro: string; caution: string; cautionSrc: number; inform: string;
  charts: { heightGirl: string; heightBoy: string; weightGirl: string; weightBoy: string };
  axisAge: string; axisHeight: string; axisWeight: string; unitHeight: string; unitWeight: string; percentile: string;
  /** {title} is the chart's own title. */
  desc: string; caption: string; showTable: string; tableCaption: string; age: string; birth: string; months: string; years: (n: number) => string;
  source: string; etAl: string; redrawn: string;
  /** Height charts only: how the source measured (supine length to age 3, standing height after). */
  measured: string;
};

/** The reference itself stays in Latin script in every language; only "et al." follows the page (Turkish: "ve ark."). */
export const GROWTH_SOURCE = {
  authors: "Neyzi O, Bundak R, Gökçay G,",
  rest: "Reference Values for Weight, Height, Head Circumference, and Body Mass Index in Turkish Children. J Clin Res Pediatr Endocrinol 2015;7(4):280–93. PMID 26777039.",
  doi: "10.4274/jcrpe.2183",
};

export const growthUi: Record<Lang, GrowthUi> = {
  tr: {
    title: "Türk çocukları için büyüme eğrileri (0–18 yaş)",
    intro: "Boy ve ağırlık için 3, 10, 25, 50, 75, 90 ve 97. persentil eğrileri, kız ve erkek çocuklar için ayrı grafiklerde verilmiştir. Kalın çizgi 50. persentildir. Bir grafiği açmak için başlığını seçin.",
    caution: "Tek bir ölçümden çok, ölçümlerin büyüme eğrisi üzerinde nasıl ilerlediğine bakılır", cautionSrc: 3,
    inform: "Bu grafikler bilgi içindir; değerlendirmeyi çocuk hekimi yapar.",
    charts: { heightGirl: "Boy-yaş eğrileri: kız çocuklar", heightBoy: "Boy-yaş eğrileri: erkek çocuklar", weightGirl: "Ağırlık-yaş eğrileri: kız çocuklar", weightBoy: "Ağırlık-yaş eğrileri: erkek çocuklar" },
    axisAge: "Yaş (yıl)", axisHeight: "Boy (cm)", axisWeight: "Ağırlık (kg)", unitHeight: "cm", unitWeight: "kg", percentile: "Persentil",
    desc: "Doğumdan 18 yaşa kadar yedi persentil eğrisi (3, 10, 25, 50, 75, 90, 97). Sayılar grafiğin altındaki tabloda yer alır.",
    caption: "{title}, 0–18 yaş. Yedi eğri 3, 10, 25, 50, 75, 90 ve 97. persentili gösterir; kalın çizgi 50. persentildir.",
    showTable: "Tabloyu göster", tableCaption: "{title}: persentil değerleri ({unit})", age: "Yaş", birth: "Doğum", months: "{n} ay", years: () => "{n} yaş",
    source: "Kaynak", etAl: "ve ark.", redrawn: "Yayımlanmış persentil tablolarından yeniden çizilmiştir. Veri İstanbul'daki sağlıklı çocuklardan elde edilmiştir.",
    measured: "3 yaşına kadar ölçüm yatarak (uzunluk), 3 yaşından sonra ayakta (boy) yapılmıştır.",
  },
  en: {
    title: "Growth charts for Turkish children (0–18 years)",
    intro: "Percentile curves (3rd, 10th, 25th, 50th, 75th, 90th and 97th) for height and weight are given in separate charts for girls and boys. The thick line is the 50th percentile. Select a heading to open its chart.",
    caution: "Attention goes less to a single measurement than to how the measurements progress along the growth curve", cautionSrc: 3,
    inform: "These charts are for information; the assessment is made by a paediatrician.",
    charts: { heightGirl: "Height-for-age curves: girls", heightBoy: "Height-for-age curves: boys", weightGirl: "Weight-for-age curves: girls", weightBoy: "Weight-for-age curves: boys" },
    axisAge: "Age (years)", axisHeight: "Height (cm)", axisWeight: "Weight (kg)", unitHeight: "cm", unitWeight: "kg", percentile: "Percentile",
    desc: "Seven percentile curves (3, 10, 25, 50, 75, 90, 97) from birth to 18 years. The numbers are in the table below the chart.",
    caption: "{title}, 0–18 years. The seven curves show the 3rd, 10th, 25th, 50th, 75th, 90th and 97th percentiles; the thick line is the 50th percentile.",
    showTable: "Show the table", tableCaption: "{title}: percentile values ({unit})", age: "Age", birth: "Birth", months: "{n} mo", years: () => "{n} years",
    source: "Source", etAl: "et al.", redrawn: "Redrawn from the published percentile tables. The data come from healthy children in Istanbul.",
    measured: "Up to age 3 the measurement was taken lying down (length); after age 3, standing (height).",
  },
  ru: {
    title: "Кривые роста для турецких детей (0–18 лет)",
    intro: "Перцентильные кривые (3, 10, 25, 50, 75, 90 и 97-й перцентили) для роста и веса приведены на отдельных графиках для девочек и мальчиков. Жирная линия — 50-й перцентиль. Чтобы открыть график, выберите его заголовок.",
    caution: "Смотрят не столько на отдельное измерение, сколько на то, как измерения продвигаются по кривой роста", cautionSrc: 3,
    inform: "Эти графики приведены для информации; оценку проводит педиатр.",
    charts: { heightGirl: "Рост по возрасту: девочки", heightBoy: "Рост по возрасту: мальчики", weightGirl: "Вес по возрасту: девочки", weightBoy: "Вес по возрасту: мальчики" },
    axisAge: "Возраст (лет)", axisHeight: "Рост (см)", axisWeight: "Вес (кг)", unitHeight: "см", unitWeight: "кг", percentile: "Перцентиль",
    desc: "Семь перцентильных кривых (3, 10, 25, 50, 75, 90, 97) от рождения до 18 лет. Числа приведены в таблице под графиком.",
    caption: "{title}, 0–18 лет. Семь кривых показывают 3, 10, 25, 50, 75, 90 и 97-й перцентили; жирная линия — 50-й перцентиль.",
    showTable: "Показать таблицу", tableCaption: "{title}: значения перцентилей ({unit})", age: "Возраст", birth: "Рождение", months: "{n} мес.",
    // 2, 3, 4 and every fraction take «года»; 5 to 18 take «лет».
    years: (n) => (Number.isInteger(n) && n >= 5 ? "{n} лет" : "{n} года"),
    source: "Источник", etAl: "et al.", redrawn: "Перерисовано по опубликованным таблицам перцентилей. Данные получены при обследовании здоровых детей в Стамбуле.",
    measured: "До 3 лет измеряли длину тела лёжа, после 3 лет — рост стоя.",
  },
  fa: {
    title: "منحنی‌های رشد کودکان ترکیه (۰ تا ۱۸ سال)",
    intro: "منحنی‌های صدک (صدک‌های ۳، ۱۰، ۲۵، ۵۰، ۷۵، ۹۰ و ۹۷) برای قد و وزن، در نمودارهای جداگانه برای دختران و پسران آمده است. خط ضخیم صدک ۵۰ است. برای باز کردن هر نمودار، عنوان آن را انتخاب کنید.",
    caution: "بیش از یک اندازه‌گیری واحد، به این نگاه می‌شود که اندازه‌گیری‌ها روی منحنی رشد چگونه پیش می‌روند", cautionSrc: 3,
    inform: "این نمودارها برای اطلاع است؛ ارزیابی را پزشک کودکان انجام می‌دهد.",
    charts: { heightGirl: "قد برای سن: دختران", heightBoy: "قد برای سن: پسران", weightGirl: "وزن برای سن: دختران", weightBoy: "وزن برای سن: پسران" },
    axisAge: "سن (سال)", axisHeight: "قد (سانتی‌متر)", axisWeight: "وزن (کیلوگرم)", unitHeight: "سانتی‌متر", unitWeight: "کیلوگرم", percentile: "صدک",
    desc: "هفت منحنی صدک (۳، ۱۰، ۲۵، ۵۰، ۷۵، ۹۰، ۹۷) از تولد تا ۱۸ سالگی. عددها در جدول زیر نمودار آمده‌اند.",
    caption: "{title}، ۰ تا ۱۸ سال. هفت منحنی صدک‌های ۳، ۱۰، ۲۵، ۵۰، ۷۵، ۹۰ و ۹۷ را نشان می‌دهند؛ خط ضخیم صدک ۵۰ است.",
    showTable: "نمایش جدول", tableCaption: "{title}: مقادیر صدک ({unit})", age: "سن", birth: "تولد", months: "{n} ماه", years: () => "{n} سال",
    source: "منبع", etAl: "et al.", redrawn: "بر پایهٔ جدول‌های صدک منتشرشده دوباره رسم شده است. داده‌ها از کودکان سالم در استانبول به دست آمده است.",
    measured: "تا ۳ سالگی اندازه‌گیری به‌صورت خوابیده (طول) و پس از ۳ سالگی به‌صورت ایستاده (قد) انجام شده است.",
  },
};

/** A number as the page's language writes it: decimal comma in Turkish and Russian, Persian digits and decimal sign in Persian. The digits themselves are never changed. */
export const growthNum = (s: string | number, lang: Lang) => {
  const t = String(s);
  if (lang === "en") return t;
  if (lang === "fa") return t.replace(".", "٫").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  return t.replace(".", ",");
};

export type Pt = [number, number];
/** Points are written as they are; only the computed control points are rounded (x to a thousandth of a year, y to a hundredth of a unit). */
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * SVG path through every point, in order, with a monotone cubic between neighbours (Steffen's method, the one behind d3's curveMonotoneX).
 * The curve passes exactly through each point and never leaves the vertical range of the two points it joins, so it cannot overshoot the table;
 * it starts at the first point and ends at the last (no extrapolation).
 */
export function monotonePath(pts: Pt[]): string {
  const n = pts.length;
  const h = pts.slice(1).map((p, i) => p[0] - pts[i][0]);
  const s = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / h[i]);
  const t: number[] = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const p = (s[i - 1] * h[i] + s[i] * h[i - 1]) / (h[i - 1] + h[i]);
    t[i] = (Math.sign(s[i - 1]) + Math.sign(s[i])) * Math.min(Math.abs(s[i - 1]), Math.abs(s[i]), 0.5 * Math.abs(p));
  }
  // End tangents: one-sided estimate, kept on the side of the end segment's own slope and within three times it.
  const end = (slope: number, inner: number) => { const e = (3 * slope - inner) / 2; return e * slope <= 0 ? 0 : Math.abs(e) > 3 * Math.abs(slope) ? 3 * slope : e; };
  t[0] = end(s[0], t[1]); t[n - 1] = end(s[n - 2], t[n - 2]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], k = h[i] / 3;
    d += `C${r3(x0 + k)},${r2(y0 + t[i] * k)} ${r3(x1 - k)},${r2(y1 - t[i + 1] * k)} ${x1},${y1}`;
  }
  return d;
}

/** Moves labels apart along one axis so that neighbours keep at least `gap`, shifting each as little as possible. Input and output are in ascending order. */
export function spread(ys: number[], gap: number): number[] {
  type C = { sum: number; n: number; first: number };
  const cs: C[] = [];
  const pos = (c: C) => c.sum / c.n; // position of the cluster's first label
  ys.forEach((y, i) => {
    cs.push({ sum: y, n: 1, first: i });
    while (cs.length > 1) {
      const b = cs[cs.length - 1], a = cs[cs.length - 2];
      if (pos(a) + a.n * gap <= pos(b)) break;
      // merge b into a: label j of the merged cluster sits at pos + j*gap, so each wish is reduced by its own offset
      a.sum += b.sum - b.n * a.n * gap; a.n += b.n; cs.pop();
    }
  });
  const out: number[] = [];
  cs.forEach((c) => { for (let j = 0; j < c.n; j++) out.push(pos(c) + j * gap); });
  return out;
}
