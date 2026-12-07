import PersianText from "./PersianText";

const stages = [
  ["01","روش‌های پایه","حرکت تصادفی، واکنشی، دنبال‌کردن دیوار و مارپیچ","ساده و کم‌هزینه؛ بدون حافظه فضایی کافی ممکن است پوشش تکراری یا ناقص باشد."],
  ["02","رباتیک کلاسیک تا امروز","[[Dijkstra · A* · Occupancy Grid · DWA · SLAM]]","نقشه، جست‌وجو و کنترل؛ بسیاری از این روش‌ها همچنان کاربرد دارند."],
  ["03","روش‌های پیشرفته و پژوهشی","[[Hybrid A* · MPPI · Semantic Mapping · VLA]]","کنترل پیش‌بینانه و فهم معنایی؛ هزینه محاسباتی، عدم قطعیت و ایمنی مهم‌اند."],
] as const;
export default function AlgorithmEvolutionChapter({guided=false}:{guided?:boolean}={}){
  return <main className="deck-stage future-stage evolution-stage" aria-label="Algorithm evolution">
    <h1 lang="fa">از حرکت ساده تا تصمیم هوشمند</h1>
    <p className="future-lead">قدیمی بودن یک الگوریتم به معنای منسوخ‌شدن آن نیست.</p>
    <div className="future-flow">{stages.map(([id,title,methods,detail])=><section className="future-node" key={id}><bdi dir="ltr">{id}</bdi><h2>{title}</h2><p className="evolution-methods"><PersianText text={methods}/></p><p><PersianText text={detail}/></p></section>)}</div>
    <p className="future-limit">این دسته‌بندی آموزشی است، نه آمار بازار یا ادعای پیاده‌سازی همه روش‌ها در CleanMind.</p>
    {!guided&&<div className="future-sources" dir="ltr" lang="en"><a href="https://doi.org/10.1016/j.robot.2013.09.004" target="_blank" rel="noreferrer">R4 · Coverage survey</a><a href="https://docs.nav2.org/rolling/configuration_and_development/navigation_plugins/" target="_blank" rel="noreferrer">R11 · Nav2</a><a href="https://deepmind.google/models/gemini-robotics/" target="_blank" rel="noreferrer">R15 · Gemini Robotics</a></div>}
  </main>;
}
