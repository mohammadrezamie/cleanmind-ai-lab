import { parts, type PartId } from "./RobotReveal";
import "./guidedAnatomyNarrative.css";

// Key by mesh identity, so reordering the reveal sequence cannot swap explanations.
const descriptions:Record<PartId,{title:string;detail:string}>={
  lidar:{title:"سنجش فاصله",detail:"اندازه‌گیری فاصله تا موانع با تابش و دریافت نور؛ ورودی نقشه‌سازی."},
  shell:{title:"پوسته و حفاظت",detail:"محافظت از اجزای داخلی و بدنه هنگام حرکت در محیط."},
  board:{title:"برد پردازش",detail:"دریافت داده حسگرها و اجرای الگوریتم‌های ادراک، برنامه‌ریزی و کنترل."},
  battery:{title:"تأمین انرژی",detail:"تأمین انرژی؛ ظرفیت باقی‌مانده در برنامه‌ریزی مأموریت مؤثر است."},
  bin:{title:"مخزن گردوغبار",detail:"جمع‌آوری گردوغبار و عبور جریان هوا از فیلتر."},
  drive:{title:"حرکت و نظافت",detail:"چرخ‌ها فرمان حرکت را اجرا می‌کنند و برس‌ها سطح را نظافت می‌کنند."}
};
export default function GuidedAnatomyNarrative({active}:{active:PartId}) {
  const index=parts.findIndex(p=>p.id===active);
  const current=parts[index];
  if(!current)return null;
  const item=descriptions[current.id];
  return <section className="guided-anatomy-narrative" aria-label="Robot anatomy learning sequence" lang="fa" dir="rtl">
    <div className="anatomy-focus" aria-live="polite">
      <div className="anatomy-focus-heading"><span className="anatomy-index">{(index+1).toLocaleString("fa-IR")} / {parts.length.toLocaleString("fa-IR")}</span><bdi lang="en" dir="ltr">{current.name}</bdi></div>
      <h2>{item.title}</h2><p>{item.detail}</p>
    </div>
    <ol className="anatomy-sequence">{parts.map((p,i)=><li key={p.id} data-part={p.id} aria-current={p.id===active?"step":undefined}><span>{(i+1).toLocaleString("fa-IR")}</span>{descriptions[p.id].title}</li>)}</ol>
  </section>;
}
