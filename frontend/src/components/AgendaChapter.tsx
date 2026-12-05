import { presenterRoles, speakerMinutes, totalMinutes } from "../storyboard";

const topics = [
  ["مقدمه و اهمیت موضوع","تاریخچه و سیر تحول","محصولات واقعی امروز"],
  ["معماری، سخت‌افزار و سنسورها","نقشه‌سازی، موقعیت‌یابی و مسیریابی","نظافت، باتری و مدیریت مأموریت","شبیه‌سازی، کد، ریاضیات و مقایسه","آزمایش زنده نهایی"],
  ["آینده ربات‌ها و مدل‌های هوش مصنوعی","فرصت‌ها، محدودیت‌ها و جمع‌بندی","منابع و مراجع"],
] as const;

export default function AgendaChapter(){
  return <main className="deck-stage agenda-stage" aria-label="Presentation roadmap">
    <div className="agenda-heading"><p className="deck-kicker">PRESENTATION ROADMAP</p><h1 lang="fa">فهرست مطالب</h1><p>از پیدایش ربات نظافت تا هوش تجسم‌یافته</p></div>
    <div className="agenda-sections" aria-label="Three presenter sections">
      {topics.map((items,index)=><section className="agenda-section" key={presenterRoles[index]} aria-label={presenterRoles[index]}>
        <div className="agenda-meta"><bdi dir="ltr">0{index+1}</bdi><span>ارائه‌دهنده {(index+1).toLocaleString("fa-IR")} · {speakerMinutes[index].toLocaleString("fa-IR")} دقیقه</span></div>
        <h2>{presenterRoles[index]}</h2>
        <ul>{items.map(item=><li key={item}>{item}</li>)}</ul>
      </section>)}
    </div>
    <p className="agenda-foot">{totalMinutes.toLocaleString("fa-IR")} دقیقه (زمان پیشنهادی) · سه بخش · آزمایش‌های واقعی پایتون</p>
  </main>;
}
