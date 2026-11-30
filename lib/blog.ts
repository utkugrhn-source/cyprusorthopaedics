import fs from "fs";
import path from "path";
import type { Lang } from "@/lib/site";
import type { TargetHeightUi } from "@/components/TargetHeight";

export type Source = { title: string; publisher: string; url: string; year?: string };
/** after: optional paragraphs shown below the list (when the text continues after it). */
export type Section = { h: string; p: string[]; list?: string[]; after?: string[] };
export type Faq = { q: string; a: string };
export type ArticleLang = { slug: string; title: string; description: string; summary: string; sections: Section[]; faq: Faq[]; note?: string };
/**
 * A short video placed in an article, per language and optional (a video usually exists in one language only).
 * It lives beside i18n, not inside it, so scripts/check_articles.py (which requires the same keys in every language) does not see it.
 * youtube: the video id. duration: ISO 8601 (PT52S). uploadDate: as YouTube gives it. poster: a file under public/, never YouTube's thumbnail.
 * at: index of the section it follows (0-based); left out, it follows the summary. transcript: the spoken text, one paragraph per item.
 * source: where the video's numbers come from, when the article's own source list does not hold it.
 */
export type ArticleVideo = { youtube: string; title: string; description: string; duration: string; uploadDate: string; poster: string; at?: number; transcript: string[]; source?: Source };
/**
 * A small interactive tool placed in an article, the same in every language. Like video, it lives beside i18n so check_articles.py does not see it.
 * id: which tool (components/ArticlePage.tsx knows them). at: index of the section it follows (0-based).
 * An article's "widget" field holds one of these or a list of them; several may follow the same section, in list order.
 */
export type ArticleWidget = { id: "target-height" | "growth-charts" | "motor-windows"; at: number };
export type Article = { id: string; area: string; updated: string; reviewer: string; reviewed?: boolean; sources: Source[]; i18n: Record<Lang, ArticleLang>; video?: Partial<Record<Lang, ArticleVideo>>; widget?: ArticleWidget | ArticleWidget[] };

const DIR = path.join(process.cwd(), "content", "blog");
let cache: Article[] | null = null;
export function allArticles(): Article[] {
  if (cache) return cache;
  cache = fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Article);
  return cache;
}
export const findArticle = (lang: Lang, slug: string) => allArticles().find((a) => a.i18n[lang].slug === decodeURIComponent(slug));
export const blogUrl = (lang: Lang, a: Article) => `/${lang}/blog/${a.i18n[lang].slug}`;
export const articlesOfArea = (areaId: string) => allArticles().filter((a) => a.area === areaId);

export const blogUi: Record<Lang, { title: string; lead: string; metaTitle: string; metaDesc: string; back: string; sources: string; faq: string; reviewed: string; updated: string; book: string; related: string; note: string; read: string }> = {
  tr: {
    title: "Hasta rehberi",
    lead: "Sık karşılaştığımız ortopedi sorunlarını, ne zaman izlenebileceğini, ne zaman tedavi gerektiğini ve sürecin nasıl işlediğini yazıyoruz. Her yazı kaynaklarıyla birlikte verilir.",
    metaTitle: "Ortopedi hasta rehberi · Cyprus Orthopaedics",
    metaDesc: "Girne'de ortopedi ve travmatoloji: omuz, el, kalça, diz, ayak, kırık, çocuk ortopedisi ve tümör konularında kaynaklı hasta bilgilendirme yazıları.",
    back: "← Hasta rehberi", sources: "Kaynaklar", faq: "Sık sorulan sorular", reviewed: "Gözden geçiren", updated: "Güncelleme", book: "Randevu al", related: "Bu alandaki diğer yazılar", read: "Oku",
    note: "Bu yazı genel bilgi içindir; muayenenin ve görüntülemenin yerini tutmaz. Kendinize ait bir yakınmanız varsa hekime başvurun.",
  },
  en: {
    title: "Patient guide",
    lead: "Plain-language articles on the orthopaedic problems we see most often: when watching is safe, when treatment is needed and how it works. Every article lists its sources.",
    metaTitle: "Orthopaedic patient guide · Cyprus Orthopaedics",
    metaDesc: "Orthopaedics and trauma in Kyrenia (Girne): sourced patient information on the shoulder, hand, hip, knee, foot, fractures, children's orthopaedics and tumours.",
    back: "← Patient guide", sources: "Sources", faq: "Frequently asked questions", reviewed: "Reviewed by", updated: "Updated", book: "Book an appointment", related: "More in this area", read: "Read",
    note: "This article is general information and does not replace an examination or imaging. If you have symptoms, see a doctor.",
  },
  ru: {
    title: "Справочник для пациентов",
    lead: "Мы пишем об ортопедических проблемах, с которыми сталкиваемся чаще всего: когда за ними можно наблюдать, когда требуется лечение и как оно проходит. К каждой статье приведены источники.",
    metaTitle: "Справочник пациента по ортопедии · Cyprus Orthopaedics",
    metaDesc: "Ортопед в Гирне (Кирения): статьи для пациентов с источниками — плечо, кисть, тазобедренный сустав, колено, стопа, переломы, детская ортопедия, опухоли.",
    back: "← Справочник для пациентов", sources: "Источники", faq: "Часто задаваемые вопросы", reviewed: "Рецензент", updated: "Обновлено", book: "Записаться на приём", related: "Другие статьи этого раздела", read: "Читать",
    note: "Эта статья содержит общую информацию и не заменяет осмотра и инструментального обследования. Если вас что-то беспокоит, обратитесь к врачу. Приём ведётся на турецком и английском языках.",
  },
  fa: {
    title: "راهنمای بیماران",
    lead: "دربارهٔ مشکلات ارتوپدی‌ای که بیشتر با آن‌ها روبه‌رو می‌شویم می‌نویسیم: چه زمانی می‌توان آن‌ها را زیر نظر گرفت، چه زمانی درمان لازم است و روند کار چگونه است. هر نوشته همراه با منابعش ارائه می‌شود.",
    metaTitle: "راهنمای بیماران ارتوپدی · Cyprus Orthopaedics",
    metaDesc: "ارتوپدی و تروماتولوژی در گیرنه: نوشته‌های مستند برای بیماران دربارهٔ شانه، دست، لگن، زانو، پا، شکستگی، ارتوپدی کودکان و تومور.",
    back: "→ راهنمای بیماران", sources: "منابع", faq: "پرسش‌های پرتکرار", reviewed: "بازبینی‌کننده", updated: "به‌روزرسانی", book: "گرفتن نوبت", related: "نوشته‌های دیگر در این زمینه", read: "بخوانید",
    note: "این نوشته برای اطلاعات عمومی است و جای معاینه و تصویربرداری را نمی‌گیرد. اگر خودتان مشکلی دارید، به پزشک مراجعه کنید. معاینه و مشاوره به زبان‌های ترکی و انگلیسی انجام می‌شود.",
  },
};

/** Interface text of the target-height calculator (components/TargetHeight.tsx). Every sentence restates the article "child-height"; nothing new is claimed. */
export const targetHeightUi: Record<Lang, TargetHeightUi> = {
  tr: {
    title: "Hedef boy hesaplama aracı",
    intro: "Yukarıdaki formülü anne ve babanın boyuna uygular. Sonuç bir tahmindir ve bir aralıkla birlikte verilir.",
    sex: "Çocuğun cinsiyeti", girl: "Kız", boy: "Erkek", mother: "Anne boyu (cm)", father: "Baba boyu (cm)",
    hint: "Ölçülmüş boyu santim olarak yazın (120–220).", submit: "Hesapla",
    errSex: "Çocuğun cinsiyetini seçin.", errEmpty: "Boyu santim olarak yazın.", errNumber: "Yalnız rakam yazın; örnek: 165 ya da 165,5.", errRange: "120 ile 220 santim arasında bir değer yazın.",
    result: "Hedef boy (erişkin boy tahmini)", value: "yaklaşık {n} cm", range: "{a}–{b} cm",
    ranges: ["Artı eksi 8,5 santim aralığı", "Artı eksi 10,2 santim aralığı"],
    within: "Çocukların yaklaşık yüzde 95'i bu aralığın içinde kalır, hepsi değil.",
    notes: [
      "Bu bir tahmindir, kesin bir hesap değildir.",
      "Hesap beyan edilen değil, ölçülen anne-baba boyuyla yapılmalıdır.",
      "Hedef boy erişkin boy içindir; çocuğun bugünkü boyu doğal olarak bundan kısadır.",
      "Asıl yol gösteren çocuğun büyüme eğrisidir; kaygınız varsa çocuğunuzu çocuk hekimine gösterin.",
    ],
    rounding: "Sonuçlar yarım santime yuvarlanmıştır.",
    privacy: "Girdiğiniz değerler cihazınızdan çıkmaz; hiçbir yere gönderilmez, kaydedilmez.",
    noscript: "Bu araç tarayıcıda JavaScript ile çalışır. JavaScript kapalıysa hesabı yukarıdaki formülle elle yapabilirsiniz.",
  },
  en: {
    title: "Target height calculator",
    intro: "Applies the formula above to the mother's and father's heights. The result is an estimate and is given together with a range.",
    sex: "Child's sex", girl: "Girl", boy: "Boy", mother: "Mother's height (cm)", father: "Father's height (cm)",
    hint: "Enter the measured height in centimetres (120–220).", submit: "Calculate",
    errSex: "Select the child's sex.", errEmpty: "Enter the height in centimetres.", errNumber: "Enter digits only, for example 165 or 165.5.", errRange: "Enter a value between 120 and 220 centimetres.",
    result: "Target height (estimate of adult height)", value: "about {n} cm", range: "{a}–{b} cm",
    ranges: ["Range of plus or minus 8.5 centimetres", "Range of plus or minus 10.2 centimetres"],
    within: "About 95 per cent of children fall within this range, not all of them.",
    notes: [
      "This is an estimate, not an exact calculation.",
      "The calculation should be done with the parents' measured, not reported, heights.",
      "Target height refers to adult height; a child's present height is naturally shorter.",
      "What really guides is the child's growth curve; if you are worried, have your child seen by a paediatrician.",
    ],
    rounding: "Results are rounded to the nearest half centimetre.",
    privacy: "The values you enter do not leave your device; they are not sent or stored anywhere.",
    noscript: "This calculator runs in the browser with JavaScript. If JavaScript is off, you can do the calculation by hand with the formula above.",
  },
  ru: {
    title: "Калькулятор целевого роста",
    intro: "Применяет приведённую выше формулу к росту матери и отца. Результат — это оценка, его указывают вместе с диапазоном.",
    sex: "Пол ребёнка", girl: "Девочка", boy: "Мальчик", mother: "Рост матери (см)", father: "Рост отца (см)",
    hint: "Укажите измеренный рост в сантиметрах (120–220).", submit: "Рассчитать",
    errSex: "Выберите пол ребёнка.", errEmpty: "Укажите рост в сантиметрах.", errNumber: "Введите только цифры, например 165 или 165,5.", errRange: "Введите значение от 120 до 220 сантиметров.",
    result: "Целевой рост (оценка взрослого роста)", value: "около {n} см", range: "{a}–{b} см",
    ranges: ["Диапазон плюс-минус 8,5 сантиметра", "Диапазон плюс-минус 10,2 сантиметра"],
    within: "Примерно 95 процентов детей оказываются в этом диапазоне, но не все.",
    notes: [
      "Это оценка, а не точный расчёт.",
      "Расчёт нужно делать по измеренному, а не по названному росту родителей.",
      "Целевой рост относится к росту взрослого человека; нынешний рост ребёнка, естественно, меньше.",
      "Главный ориентир — кривая роста ребёнка; если вас что-то беспокоит, покажите ребёнка педиатру.",
    ],
    rounding: "Результаты округлены до половины сантиметра.",
    privacy: "Введённые значения не покидают ваше устройство: они никуда не отправляются и не сохраняются.",
    noscript: "Калькулятор работает в браузере с помощью JavaScript. Если JavaScript отключён, расчёт можно сделать вручную по формуле выше.",
  },
  fa: {
    title: "ابزار محاسبهٔ قد هدف",
    intro: "این ابزار فرمول بالا را روی قد مادر و پدر به کار می‌برد. نتیجه یک برآورد است و همراه با یک بازه بیان می‌شود.",
    sex: "جنسیت کودک", girl: "دختر", boy: "پسر", mother: "قد مادر (سانتی‌متر)", father: "قد پدر (سانتی‌متر)",
    hint: "قد اندازه‌گیری‌شده را به سانتی‌متر بنویسید (۱۲۰ تا ۲۲۰).", submit: "محاسبه",
    errSex: "جنسیت کودک را انتخاب کنید.", errEmpty: "قد را به سانتی‌متر بنویسید.", errNumber: "فقط عدد بنویسید؛ برای نمونه ۱۶۵ یا ۱۶۵٫۵.", errRange: "عددی بین ۱۲۰ و ۲۲۰ سانتی‌متر بنویسید.",
    result: "قد هدف (برآورد قد بزرگسالی)", value: "حدود {n} سانتی‌متر", range: "از {a} تا {b} سانتی‌متر",
    ranges: ["بازهٔ مثبت و منفی ۸٫۵ سانتی‌متر", "بازهٔ مثبت و منفی ۱۰٫۲ سانتی‌متر"],
    within: "حدود ۹۵ درصد کودکان در این بازه قرار می‌گیرند، نه همهٔ آن‌ها.",
    notes: [
      "این یک برآورد است، نه یک محاسبهٔ قطعی.",
      "محاسبه باید با قد اندازه‌گیری‌شدهٔ پدر و مادر انجام شود، نه با قدی که گفته می‌شود.",
      "قد هدف مربوط به قد بزرگسالی است؛ قد کنونی کودک طبیعتاً کوتاه‌تر از آن است.",
      "ملاک اصلی منحنی رشد کودک است؛ اگر نگرانی دارید، کودک خود را به پزشک کودکان نشان دهید.",
    ],
    rounding: "نتیجه‌ها تا نیم سانتی‌متر گرد شده‌اند.",
    privacy: "عددهایی که وارد می‌کنید از دستگاه شما خارج نمی‌شود؛ به جایی فرستاده یا ذخیره نمی‌شود.",
    noscript: "این ابزار در مرورگر و با جاوااسکریپت کار می‌کند. اگر جاوااسکریپت خاموش است، می‌توانید محاسبه را با فرمول بالا به‌صورت دستی انجام دهید.",
  },
};
