const headings = ["تاریخچه و محصولات","ربات و الگوریتم‌ها","آینده و جمع‌بندی"] as const;

const topics = [
  ["مسئله نظافت خودکار","سیر تحول فناوری","محصولات واقعی"],
  ["تکامل حسگرها و نقشه محیط","تصمیم‌گیری، ریاضی و کد","مقایسه علمی الگوریتم‌ها"],
  ["یادگیری و خانه هوشمند","تحول دیجیتال و جمع‌بندی","آزمایشگاه زنده و منابع"]
] as const;

export default function AgendaChapter(){
  return <main className="deck-stage agenda-stage" aria-label="Presentation roadmap">
    <div className="agenda-heading"><p className="deck-kicker">PRESENTATION ROADMAP</p><h1 lang="fa">فهرست مطالب</h1></div>
    <div className="agenda-sections" aria-label="Presentation topics">
      {topics.map((items,index)=><section className="agenda-section" key={headings[index]} aria-label={headings[index]}>
        <div className="agenda-meta"><bdi dir="ltr">0{index+1}</bdi></div>
        <h2>{headings[index]}</h2>
        <ul>{items.map(item=><li key={item}>{item}</li>)}</ul>
      </section>)}
    </div>
  </main>;
}
