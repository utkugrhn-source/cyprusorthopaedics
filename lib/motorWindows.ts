import type { Lang } from "@/lib/site";

/**
 * WHO Motor Development Study: windows of achievement for six gross motor milestones (article "baby-walking").
 * Each window runs from the 1st to the 99th percentile, in months, exactly as the study's abstract gives them
 * (WHO Multicentre Growth Reference Study Group, Acta Paediatr Suppl 2006;450:86–95, PMID 16817682).
 * The study marks nothing inside a window, so the chart draws no mean or median either.
 * Values are kept as written (strings) so that scripts/check_motor_windows.py can compare the built page with the source digit for digit.
 */
export type MotorKey = "sit" | "standAssist" | "crawl" | "walkAssist" | "standAlone" | "walkAlone";
export const MOTOR_WINDOWS: { key: MotorKey; lo: string; hi: string }[] = [
  { key: "sit", lo: "3.8", hi: "9.2" },
  { key: "standAssist", lo: "4.8", hi: "11.4" },
  { key: "crawl", lo: "5.2", hi: "13.5" },
  { key: "walkAssist", lo: "5.9", hi: "13.7" },
  { key: "standAlone", lo: "6.9", hi: "16.9" },
  { key: "walkAlone", lo: "8.2", hi: "17.6" },
];
/** Age axis, months. */
export const MOTOR_X_MAX = 18;

export type MotorUi = {
  /** Milestone names: the same words as the list in the article just above the chart. */
  names: Record<MotorKey, string>;
  title: string; desc: string; axis: string;
  /** {a} and {b}: the window's ends, already written in the page's digits. */
  range: string;
  caption: string; source: string; showTable: string; tableCaption: string; colMilestone: string; colLo: string; colHi: string;
};

export const motorUi: Record<Lang, MotorUi> = {
  tr: {
    names: { sit: "Desteksiz oturma", standAssist: "Destekle ayakta durma", crawl: "Emekleme (el ve dizler üstünde)", walkAssist: "Destekle yürüme", standAlone: "Tek başına ayakta durma", walkAlone: "Tek başına yürüme" },
    title: "DSÖ'nün altı kaba motor basamağı: yaş pencereleri (ay)",
    desc: "Altı basamağın yaş pencerelerini gösteren yatay çubuklar, 0–18 ay. Sayılar çizelgenin altındaki tabloda da yer alır.",
    axis: "Yaş (ay)", range: "{a}–{b} ay",
    caption: "Her çubuk, DSÖ çalışmasındaki sağlıklı çocukların yüzde 1'i ile yüzde 99'unun o basamağa ulaştığı yaş aralığını gösterir; çubuğun içindeki hiçbir nokta 'olması gereken' yaş değildir.",
    source: "Kaynak: WHO Multicentre Growth Reference Study Group. WHO Motor Development Study: windows of achievement for six gross motor development milestones. Acta Paediatr Suppl 2006;450:86–95. Çubuklar, sağlıklı çocukların %1'i ile %99'unun basamağa ulaştığı yaş aralığını gösterir. Grafik bu yayındaki sayılardan yeniden çizilmiştir. Gelişim çocuktan çocuğa değişir; kaygınız varsa çocuk hekiminize başvurun.",
    showTable: "Tabloyu göster", tableCaption: "DSÖ'nün altı kaba motor basamağı: yaş pencereleri (ay)",
    colMilestone: "Basamak", colLo: "Pencerenin başı (ay)", colHi: "Pencerenin sonu (ay)",
  },
  en: {
    names: { sit: "Sitting without support", standAssist: "Standing with assistance", crawl: "Crawling (on hands and knees)", walkAssist: "Walking with assistance", standAlone: "Standing alone", walkAlone: "Walking alone" },
    title: "WHO's six gross motor milestones: age windows (months)",
    desc: "Horizontal bars showing the age windows of the six milestones, 0–18 months. The numbers are also in the table below the chart.",
    axis: "Age (months)", range: "{a}–{b} months",
    caption: "Each bar shows the age range within which 1 per cent to 99 per cent of the healthy children in the WHO study reached that milestone; no point inside a bar is the age a child 'should' reach it.",
    source: "Source: WHO Multicentre Growth Reference Study Group. WHO Motor Development Study: windows of achievement for six gross motor development milestones. Acta Paediatr Suppl 2006;450:86–95. The bars show the age range within which 1% to 99% of healthy children reached the milestone. The chart has been redrawn from the figures in this publication. Development varies from child to child; if you are concerned, see your paediatrician.",
    showTable: "Show the table", tableCaption: "WHO's six gross motor milestones: age windows (months)",
    colMilestone: "Milestone", colLo: "Start of window (months)", colHi: "End of window (months)",
  },
  ru: {
    names: { sit: "Сидение без поддержки", standAssist: "Стояние с поддержкой", crawl: "Ползание (на руках и коленях)", walkAssist: "Ходьба с поддержкой", standAlone: "Самостоятельное стояние", walkAlone: "Самостоятельная ходьба" },
    title: "Шесть этапов крупной моторики по данным ВОЗ: возрастные окна (месяцы)",
    desc: "Горизонтальные полосы, показывающие возрастные окна шести этапов, 0–18 месяцев. Числа также приведены в таблице под графиком.",
    axis: "Возраст (месяцы)", range: "{a}–{b} месяца",
    caption: "Каждая полоса показывает возрастной диапазон, в котором этого этапа достигли от 1 до 99 процентов здоровых детей в исследовании ВОЗ; ни одна точка внутри полосы не является «положенным» возрастом.",
    source: "Источник: WHO Multicentre Growth Reference Study Group. WHO Motor Development Study: windows of achievement for six gross motor development milestones. Acta Paediatr Suppl 2006;450:86–95. Полосы показывают возрастной диапазон, в котором этапа достигли от 1% до 99% здоровых детей. График перерисован по числам из этой публикации. Развитие у каждого ребёнка идёт по-своему; если вас что-то беспокоит, обратитесь к педиатру.",
    showTable: "Показать таблицу", tableCaption: "Шесть этапов крупной моторики по данным ВОЗ: возрастные окна (месяцы)",
    colMilestone: "Этап", colLo: "Начало окна (мес.)", colHi: "Конец окна (мес.)",
  },
  fa: {
    names: { sit: "نشستن بدون تکیه‌گاه", standAssist: "ایستادن با کمک", crawl: "چهار دست و پا رفتن (روی دست‌ها و زانوها)", walkAssist: "راه رفتن با کمک", standAlone: "ایستادن مستقل", walkAlone: "راه رفتن مستقل" },
    title: "شش مرحلهٔ حرکتی درشت از سازمان جهانی بهداشت: پنجره‌های سنی (ماه)",
    desc: "نوارهای افقی که پنجره‌های سنی شش مرحله را از ۰ تا ۱۸ ماه نشان می‌دهند. عددها در جدول زیر نمودار هم آمده‌اند.",
    axis: "سن (ماه)", range: "{a} تا {b} ماه",
    caption: "هر نوار بازهٔ سنی‌ای را نشان می‌دهد که در آن ۱ تا ۹۹ درصد کودکان سالم در مطالعهٔ سازمان جهانی بهداشت به آن مرحله رسیدند؛ هیچ نقطه‌ای درون نوار سنِ «درست» نیست.",
    source: "منبع: WHO Multicentre Growth Reference Study Group. WHO Motor Development Study: windows of achievement for six gross motor development milestones. Acta Paediatr Suppl 2006;450:86–95. نوارها بازهٔ سنی‌ای را نشان می‌دهند که در آن ۱ تا ۹۹ درصد کودکان سالم به آن مرحله رسیدند. این نمودار از روی عددهای همین مقاله دوباره رسم شده است. رشد و تکامل از کودکی به کودک دیگر فرق می‌کند؛ اگر نگرانی دارید به پزشک کودکان خود مراجعه کنید.",
    showTable: "نمایش جدول", tableCaption: "شش مرحلهٔ حرکتی درشت از سازمان جهانی بهداشت: پنجره‌های سنی (ماه)",
    colMilestone: "مرحله", colLo: "آغاز پنجره (ماه)", colHi: "پایان پنجره (ماه)",
  },
};

/** The reference itself, in Latin script, is part of each language's `source` line; this split lets the component keep it left-to-right on the Persian page. */
export const MOTOR_REF = "WHO Multicentre Growth Reference Study Group. WHO Motor Development Study: windows of achievement for six gross motor development milestones. Acta Paediatr Suppl 2006;450:86–95.";
