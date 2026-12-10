import PersianText from "./PersianText";
import { useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";

const entries = [
  ["LiDAR", "سنجش فاصله با نور لیزر برای شناخت هندسه محیط. در شبیه‌ساز از مدل ساده سنسور فاصله استفاده می‌کنیم."],
  ["Occupancy Grid Mapping", "تقسیم محیط به سلول‌هایی که احتمال وجود مانع در هر یک با داده سنسورها به‌روزرسانی می‌شود."],
  ["Localization", "تخمین موقعیت و جهت ربات در محیط. در نسخه فعلی موقعیت ربات از شبیه‌ساز دریافت می‌شود."],
  ["SLAM", "ساخت نقشه و تخمین هم‌زمان موقعیت ربات. نقشه‌سازی با موقعیت معلوم در این پروژه معادل SLAM کامل نیست."],
  ["Reactive Navigation", "انتخاب حرکت براساس وضعیت فعلی سنسورها، بدون محاسبه مسیر سراسری."],
  ["Coverage Path Planning", "برنامه‌ریزی برای عبور از نواحی قابل‌دسترسی و کاهش بخش‌های تمیزنشده یا پیمایش تکراری."],
  ["A* Search", "جست‌وجوی مسیر با ترکیب هزینه پیموده‌شده و تخمین هزینه باقی‌مانده تا هدف."],
  ["Heuristic", "تابع تخمین هزینه رسیدن به هدف؛ در A* برای هدایت جست‌وجو به کار می‌رود."],
  ["Dynamic Window Approach (DWA)", "نمونه‌برداری از سرعت‌های خطی و زاویه‌ای، پیش‌بینی مسیر کوتاه‌مدت و انتخاب حرکت مناسب براساس امتیاز و فاصله از موانع."],
  ["Battery-aware Planning", "تصمیم‌گیری درباره ادامه مأموریت یا بازگشت به ایستگاه شارژ با توجه به انرژی موجود؛ در شبیه‌ساز چرخه بازگشت، شارژ آموزشی و ادامه نظافت پیاده‌سازی شده است."],
  ["Ground Truth", "وضعیت واقعی محیط در شبیه‌ساز که برای ارزیابی به کار می‌رود؛ نباید به‌جای داده سنسور به الگوریتم داده شود."],
  ["Collision Guard", "سازوکار محافظ شبیه‌ساز برای جلوگیری از هم‌پوشانی غیرمجاز. مداخله آن با موفقیت مستقل الگوریتم تفاوت دارد."]
] as const;

// Match common Persian keyboard forms without changing the displayed text.
function searchKey(text: string) {
  return text.normalize("NFKC").toLowerCase()
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\u0640\u064b-\u065f\u0670]/gu, "")
    .replace(/[\s\u200c]+/gu, " ").trim();
}

export default function TechnicalGlossary() {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const key = searchKey(query);
  const matches = entries.filter(([term, explanation]) =>
    searchKey(term + " " + explanation).includes(key));
  return <>
    <button className="deck-button" onClick={() => { setQuery(""); dialog.current?.showModal(); search.current?.focus(); }} aria-label="Open technical glossary"><BookOpen size={17}/> واژه‌نامه</button>
    <dialog ref={dialog} className="technical-glossary" aria-labelledby="glossary-title" onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }} onKeyDown={event => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.current?.close();
      }
    }}>
      <div className="glossary-panel">
        <header><div><p className="deck-kicker">TECHNICAL GLOSSARY</p><h2 id="glossary-title" lang="fa" dir="rtl">اصطلاحات تخصصی</h2></div><button className="deck-button" aria-label="Close glossary" onClick={() => dialog.current?.close()}><X size={20}/></button></header>
        <input ref={search} aria-label="Search terms" type="search" dir="auto" placeholder="جست‌وجوی اصطلاحات" value={query} onChange={event => setQuery(event.target.value)} />
        <dl>{matches.map(([term, explanation]) => <div key={term}><dt lang="en" dir="ltr">{term}</dt><dd lang="fa" dir="rtl"><PersianText text={explanation}/></dd></div>)}</dl>
        {matches.length === 0 && <p role="status" lang="fa" dir="rtl"><PersianText text={"اصطلاحی با این عبارت پیدا نشد."}/></p>}
      </div>
    </dialog>
  </>;
}
