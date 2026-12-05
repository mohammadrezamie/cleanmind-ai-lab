import PersianText from "./PersianText";
import RobotReveal from "./RobotReveal";
import { presentationCredits } from "../presentationCredits";

export default function ConclusionChapter({onLab,guided=false}:{onLab:()=>void;guided?:boolean}) {
  return <main className="deck-stage conclusion-stage" aria-label="Conclusion">
    <p className="deck-kicker">14 / FINDINGS & QUESTIONS</p>
    <div className="conclusion-layout">
      <section>
        <h1 lang="en" dir="ltr">More than <em>motion.</em></h1>
        <p className="deck-fa" lang="fa" dir="rtl"><PersianText text={"هوشمندی در ارتباط میان ادراک، تصمیم و عمل شکل می‌گیرد."}/></p>
        <div className="conclusion-findings" lang="fa" dir="rtl">
          <p>نقشه از داده سنسورها ساخته می‌شود؛ موقعیت در مدل فعلی معلوم است.</p>
          <p><PersianText text="برنامه‌ریزی سراسری، کنترل محلی و مدیریت انرژی در یک مأموریت Python با هم کار می‌کنند."/></p>
          <p>مقایسه باید بر اساس داده اندازه‌گیری‌شده باشد، حتی اگر کنترلر پیشرفته بهتر عمل نکند.</p>
        </div>
        <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={"محدودیت‌ها: SLAM مستقل، تضمین اجتناب از موانع متحرک، اتصال فیزیکی شارژر و رفتار واقعی باتری مدل نشده یا اثبات نشده‌اند."}/></p>
        <button className="deck-primary" onClick={onLab}>Questions · Open live lab</button>
      </section>
      <section>
        <div className="industry-model"><RobotReveal guided={guided} progress={0} selected={null}/></div>
        <div className="conclusion-credits" lang="fa" dir="rtl">
          <strong>با سپاس از {presentationCredits.instructor}</strong>
          <p>{presentationCredits.presenters.join(" · ")}</p>
          <small>{presentationCredits.course}</small>
        </div>
      </section>
    </div>
  </main>;
}
