import PersianText from "./PersianText";
import RobotReveal from "./RobotReveal";
import { presentationCredits } from "../presentationCredits";
import "./conclusionChapter.css";

const findings = [
  ["ادراک", "نقشه احتمالی را از داده سنسورها با موقعیت معلوم می‌سازیم."],
  ["پیاده‌سازی", "موتور Python ما مسیر، پوشش کف و مدیریت انرژی را به حرکت ربات تبدیل می‌کند."],
  ["ارزیابی", "در شرایط یکسان، هزینه مسیر، پوشش و انرژی را مقایسه می‌کنیم؛ نه صرفاً پیچیدگی الگوریتم."],
] as const;

export default function ConclusionChapter({onLab,guided=false}:{onLab:()=>void;guided?:boolean}) {
  return <main className="deck-stage conclusion-stage conclusion-editorial" aria-label="Conclusion">
    <div className="conclusion-layout">
      <section className="conclusion-narrative" aria-label="Scientific findings" lang="fa" dir="rtl">
        <p className="conclusion-eyebrow" lang="en" dir="ltr">CLEANMIND / KEY FINDINGS</p>
        <h1 lang="fa">فراتر از حرکت؛<br/><em>یک چرخه هوشمند.</em></h1>
        <div className="conclusion-findings">
          {findings.map(([label,detail],index)=><div className="conclusion-finding" key={label}>
            <bdi dir="ltr">0{index+1}</bdi>
            <div><h2>{label}</h2><p><PersianText text={detail}/></p></div>
          </div>)}
        </div>
        <aside className="lesson-limit conclusion-boundary" aria-label="Scientific limitations"><strong>مرز شبیه‌سازی</strong><p><PersianText text="SLAM مستقل، اجتناب تضمین‌شده از مانع متحرک، اتصال فیزیکی شارژر و رفتار واقعی باتری اثبات نشده‌اند."/></p></aside>
        {!guided&&<button className="deck-primary" onClick={onLab}>ورود به شبیه‌سازی نهایی</button>}
      </section>
      <section className="conclusion-visual" aria-label="Robot model and live simulation transition">
        <div className="industry-model"><RobotReveal guided={guided} classroomSchematic={guided} progress={0} selected={null}/></div>
        <div className="conclusion-next" lang="fa" dir="rtl"><strong>گام بعد: آزمایش زنده</strong><span>از انتخاب الگوریتم تا مشاهده رفتار و داده واقعی، سپس منابع</span></div>
        <div className="conclusion-credits" lang="fa" dir="rtl">
          <strong>با سپاس از {presentationCredits.instructor}</strong>
          <p>{presentationCredits.presenters.join(" · ")}</p>
          <small>{presentationCredits.course}</small>
        </div>
      </section>
    </div>
  </main>;
}
