import PersianText from "./PersianText";
import GuidedMathEvidence from "./GuidedMathEvidence";
import type { SimulationSnapshot } from "../types";

type Formula = { title: string; titleFa: string; summary: string; equation: string; explanation: string; example: string; note: number };
const formulas: Record<string, Formula[]> = {
  "baseline-reactive-avoidance": [
    {title:"Front clearance",titleFa:"فاصله آزاد روبه‌رو",summary:"کمترین فاصله در زاویه ±۴۵ درجه؛ d بر حسب متر.",equation:"d_front = min {dᵢ : |θᵢ| ≤ π/4}",explanation:"کمترین فاصله در محدوده ۴۵ درجه چپ و راست جهت حرکت. dᵢ فاصله بر حسب متر و θᵢ زاویه نسبی سنسور بر حسب رادیان است.",example:"فاصله‌ها: ۰٫۴، ۰٫۹ و ۱٫۲ متر؛ نتیجه: [[d_front = 0.4 m]]",note:0},
    {title:"Piecewise control",titleFa:"قانون کنترل قطعه‌ای",summary:"مانع نزدیک: چرخش درجا؛ در غیر این صورت حرکت مستقیم.",equation:"(v, ω) = (0, 0.75 ω_max s)   if d_front < 0.72\n(v, ω) = (min(0.22, v_max), 0)   otherwise",explanation:"اگر مانع نزدیک باشد، سرعت خطی صفر و سرعت زاویه‌ای متناسب با جهت چرخش می‌شود. در غیر این صورت ربات مستقیم حرکت می‌کند.",example:"چون [[0.4 < 0.72]]، ربات درجا می‌چرخد؛ سرعت خطی صفر است.",note:1},
    {title:"Turn direction",titleFa:"انتخاب جهت چرخش",summary:"چرخش به سمت فضای بازتر؛ در تساوی جهت مثبت.",equation:"s = +1 if mean(d_left) ≥ mean(d_right)\ns = −1 otherwise",explanation:"سمت دارای میانگین فاصله بیشتر انتخاب می‌شود؛ در حالت مساوی جهت مثبت اولویت دارد.",example:"میانگین چپ ۱٫۲ و راست ۰٫۸ متر؛ نتیجه: [[s = +1]]",note:2}
  ],
  "occupancy-grid": [
    {title:"Ray projection",titleFa:"تصویر پرتو روی نقشه",summary:"موقعیت معلوم + فاصله d و زاویه پرتو α.",equation:"x_hit = x + d cos(θ + α)\ny_hit = y + d sin(θ + α)",explanation:"x و y موقعیت معلوم ربات، θ جهت ربات، α زاویه نسبی پرتو و d فاصله اندازه‌گیری‌شده است. در کد برای انتخاب سمت درست مرز سلول، آفست بسیار کوچکی به فاصله برخورد افزوده می‌شود.",example:"[[(x,y)=(1,1)]]، [[θ+α=0]]، [[d=2 → (3,1)]] متر.",note:1},
    {title:"Log odds update",titleFa:"به‌روزرسانی لگاریتم نسبت شانس",summary:"p: احتمال اشغال؛ هر اسکن یک شاهد، برخورد در اولویت.",equation:"L = ln(p / (1 − p))\nL′ = clip(L + ΔL, −4, 4)\nΔL = −0.7 (free), +1.4 (hit)",explanation:"p احتمال اشغال سلول است. در هر اسکن یک شاهد برای هر سلول اعمال می‌شود و برخورد بر شاهد فضای آزاد اولویت دارد. ضرایب، انتخاب تجربی همین مدل هستند.",example:"با [[L=0]] و یک شاهد برخورد، [[L′=1.4 → p≈0.8022]]",note:2},
    {title:"Probability & classification",titleFa:"احتمال و دسته‌بندی سلول",summary:"تبدیل L به احتمال؛ سپس تعیین وضعیت سلول.",equation:"p = 1 / (1 + e⁻ᴸ)\np ≤ 0.35: Free    p ≥ 0.65: Occupied\n0.35 < p < 0.65: Unknown",explanation:"تابع Logistic مقدار Log Odds را به احتمال تبدیل می‌کند. آستانه‌ها وضعیت سلول را مشخص می‌کنند. تابع probability و state در mapping.py این تبدیل را انجام می‌دهند.",example:"[[L=−0.7 → p≈0.3318 → Free]]",note:2}
  ],
  "systematic-coverage": [
    {title:"Reachable set",titleFa:"مجموعه قابل‌دسترسی",summary:"R: سلول‌های امن متصل؛ S: پیموده‌شده؛ U: باقی‌مانده.",equation:"R = { c ∈ Safe : start ↝ c }\nU = R ∖ S",explanation:"R مجموعه سلول‌های امن متصل به موقعیت ربات با حرکت چهارجهته، S مجموعه سلول‌های پیموده‌شده و U مجموعه اهداف باقی‌مانده است.",example:"اگر ۱۲ سلول قابل‌دسترسی و ۵ سلول از همان مجموعه پیموده شده باشند، ۷ هدف باقی می‌ماند.",note:1},
    {title:"Serpentine objective",titleFa:"هدف‌گذاری رفت‌وبرگشتی",summary:"ردیف زوج: x افزایشی؛ فرد: x کاهشی؛ نه مسیر بهینه.",equation:"c* = argmin (y, (−1)ʸ x),  c ∈ U",explanation:"کوچک‌ترین کلید مرتب‌سازی زوجی انتخاب می‌شود: ابتدا شماره ردیف، سپس x در ردیف زوج و −x در ردیف فرد. این روش ترتیب رفت‌وبرگشتی است، نه بهینه‌سازی سراسری طول مسیر.",example:"ردیف صفر: [[x=0,1,2]]؛ ردیف یک: [[x=2,1,0]].",note:2},
    {title:"Measured coverage",titleFa:"پوشش اندازه‌گیری‌شده",summary:"سلول تمیز / کل قابل نظافت؛ نه اهداف باقی‌مانده.",equation:"Coverage = 100 × N_cleaned / N_cleanable",explanation:"معیار ارزیابی شبیه‌ساز از تعداد سلول‌های واقعاً تمیزشده نسبت به کل سلول‌های قابل نظافت به دست می‌آید؛ با مجموعه اهداف قابل‌دسترسی در نقشه داخلی یکسان نیست.",example:"۲۵۰ سلول تمیز از ۱۰۰۰ سلول قابل نظافت؛ نتیجه: ۲۵٪",note:1}
  ],
  "astar": [
    {title:"Priority function",titleFa:"تابع اولویت",summary:"g: هزینه طی‌شده؛ h: تخمین باقی‌مانده؛ c: هزینه گام.",equation:"f(n) = g(n) + h(n)\ng(n′) = g(n) + c(n,n′)",explanation:"g هزینه مسیر از نقطه شروع، h تخمین هزینه تا مقصد و c هزینه حرکت به همسایه است. صف اولویت کمترین f را ابتدا بررسی می‌کند.",example:"[[g=6, h=4 → f=10]] واحد سلول.",note:3},
    {title:"Manhattan heuristic",titleFa:"تخمین فاصله منهتن",summary:"حرکت چهارجهته؛ هزینه هر گام یک سلول.",equation:"h(n) = |x − x_g| + |y − y_g|",explanation:"فاصله تخمینی برای حرکت چهارجهته با هزینه یک واحد برای هر گام؛ هزینه داخلی بر حسب سلول است و مسیر نمایشی با اندازه سلول به متر تبدیل می‌شود.",example:"[[n=(2,3), goal=(6,5) → h=6]]",note:0},
    {title:"Octile heuristic",titleFa:"تخمین فاصله هشت‌جهته",summary:"حرکت قطری اختیاری؛ موتور فعلی چهارجهته است.",equation:"h = max(dx,dy) + (√2 − 1) min(dx,dy)",explanation:"در حالت اختیاری حرکت قطری، هزینه گام قطری √۲ است. موتور حرکت فعلی از حالت چهارجهته استفاده می‌کند؛ تابع جست‌وجو هر دو حالت را دارد.",example:"[[dx=4, dy=2 → h≈4.828]]",note:0}
  ],
  "dwa": [
    {title:"Dynamic window",titleFa:"پنجره سرعت قابل‌دستیابی",summary:"v: سرعت خطی؛ ω: زاویه‌ای؛ شتاب، بازه مجاز را محدود می‌کند.",equation:"v ∈ [max(0,v₀−aᵥΔt), min(v_max,v₀+aᵥΔt)]\nω ∈ [max(−ω_max,ω₀−aωΔt), min(ω_max,ω₀+aωΔt)]",explanation:"v و ω سرعت خطی و زاویه‌ای هستند. محدودیت شتاب در کد [[aᵥ=0.5 m/s²]] و [[aω=2.4 rad/s²]] است. در بازه قابل دستیابی نمونه‌برداری می‌شود.",example:"[[v₀=0.1, Δt=0.1 → v∈[0.05,0.15] m/s]]، اگر حد سرعت کمتر نباشد.",note:0},
    {title:"Unicycle motion",titleFa:"مدل سینماتیکی حرکت",summary:"پیش‌بینی حرکت: ۸ گام ۰٫۱ ثانیه‌ای.",equation:"ẋ = v cos θ   ẏ = v sin θ   θ̇ = ω\nθ′ = θ + ωΔt",explanation:"مدل سینماتیکی ربات با فرمان سرعت ثابت در هر بازه انتگرال‌گیری می‌شود. تابع integrate در motion.py مسیر خطی یا قوسی را محاسبه می‌کند؛ پیش‌بینی DWA شامل ۸ گام ۰٫۱ ثانیه‌ای است.",example:"[[θ=0, v=0.2, ω=0, Δt=0.1 → Δx=0.02 m, Δy=0]]",note:1},
    {title:"Braking reserve",titleFa:"حاشیه توقف",summary:"C: فاصله پس از کسر شعاع؛ B: حاشیه توقف مدل.",equation:"B(v) = v² / (2aᵥ) + 0.1v + 0.03\nAccept only if C ≥ B(v)",explanation:"C کمترین فاصله نمونه‌های مسیر تا نقاط مشاهده‌شده پس از کسر شعاع ربات است. B فضای توقف، جابه‌جایی بین نمونه‌ها و حاشیه ۳ سانتی‌متر را لحاظ می‌کند. این تضمین ایمنی واقعی نیست.",example:"[[v=0.2, aᵥ=0.5 → B=0.09 m]]",note:2},
    {title:"Candidate scoring",titleFa:"امتیازدهی گزینه‌ها",summary:"P: پیشرفت؛ H: هم‌راستایی؛ C: فاصله؛ S: نسبت سرعت.",equation:"J = 2P + 0.45H + 0.2 min(C,1) + 0.1S\n(v*,ω*) = argmax J (valid candidates)",explanation:"P پیشرفت نرمال‌شده به سوی هدف، [[H=(1+cos(β−θ′))/2]] هم‌راستایی، C فاصله آزاد بر حسب متر و [[S=v/v_max]] نسبت سرعت است. وزن‌ها مخصوص همین پیاده‌سازی آموزشی‌اند.",example:"[[P=0.3, H=0.8, C=0.5, S=0.6 → J=1.12]]",note:3}
  ],
  "battery-mission": [
    {title:"Energy consumption",titleFa:"مصرف انرژی",summary:"B: درصد باتری؛ ΔE: واحد درصد مصرف؛ مدل تجربی.",equation:"ΔE = Δt (0.012 + 0.025|v| + 0.004|ω|)\nB′ = max(0, B − ΔE)",explanation:"B مقدار باتری بر حسب درصد، ΔE مصرف بر حسب واحد درصد و v و ω سرعت خطی و زاویه‌ای هستند. تابع energy_cost در battery.py مدل تجربی مصرف را محاسبه می‌کند؛ توان واقعی الکتریکی نیست.",example:"[[Δt=10 s, v=0.2 m/s, ω=0 → ΔE=0.17]] واحد درصد",note:0},
    {title:"Return reserve",titleFa:"ذخیره انرژی بازگشت",summary:"N: گام‌ها؛ r: اندازه سلول؛ Θ: بودجه چرخش.",equation:"E_return ≈ E_move + E_turn + 2\nD = (N+1)r;  Θ = (N+1)π",explanation:"N تعداد گام‌های مسیر، r اندازه سلول و Θ بودجه تقریبی چرخش است. تابع estimate_return_energy از زمان حرکت و چرخش در بیشینه سرعت و حاشیه ۲ واحد درصد استفاده می‌کند. مسیر جدید ممکن است هزینه بیشتری داشته باشد.",example:"[[N=5, r=0.2 → D=1.2 m, Θ=6π rad]]",note:3},
    {title:"Decision threshold",titleFa:"آستانه تصمیم‌گیری",summary:"۲۰٪ یا کمتر: مسیر امن و انرژی کافی لازم است.",equation:"B > 20: Clean\n0 < B ≤ 20 and B ≥ E_return: Return\notherwise: Stop if empty or route unavailable/unaffordable",explanation:"در آستانه ۲۰ درصد بازگشت بررسی می‌شود؛ وجود مسیر امن و کفایت انرژی ضروری است. این آستانه یک سیاست آموزشی است، نه بهینه‌سازی مصرف جهانی.",example:"[[B=19, E_return=3 → Return]]",note:1},
    {title:"Charging model",titleFa:"مدل شارژ",summary:"شارژ آموزشی سریع تا ۸۰٪؛ حافظه نظافت حفظ می‌شود.",equation:"B′ = min(80, B + 10Δt)",explanation:"در ایستگاه، باتری با نرخ ۱۰ واحد درصد بر ثانیه شبیه‌سازی تا ۸۰ درصد افزایش می‌یابد. این شارژ سریع صرفاً برای نمایش کلاسی است. سپس برنامه نظافت با همان حافظه ادامه پیدا می‌کند.",example:"[[B=20, Δt=6 s → B′=80%]]",note:1}
  ],
  "integrated-mission": [
    {title:"Known-space constraint",titleFa:"قید فضای شناخته‌شده",summary:"تمام نقاط نمونه باید در فضای امن باشند؛ نه تضمین پیوسته.",equation:"∀ qᵢ ∈ predicted trajectory: cell(qᵢ) ∈ Safe",explanation:"همه نقاط نمونه‌برداری‌شده باید در مجموعه سلول‌های آزاد دارای حاشیه بدنه باشند؛ این بررسی گسسته تضمین ایمنی پیوسته نیست.",example:"اگر یکی از ۹ نقطه پیش‌بینی در سلول ناشناخته باشد، مسیر رد می‌شود.",note:0},
    {title:"Nominal admissibility",titleFa:"شرط پذیرش حرکت",summary:"C: فاصله پس از کسر شعاع؛ افق پیش‌بینی حداکثر ۰٫۸ ثانیه.",equation:"C = minᵢⱼ ||qᵢ − oⱼ||₂ − R\nC ≥ v²/(2×0.5) + 0.1v + 0.03",explanation:"کمترین فاصله نقاط پیش‌بینی تا نقاط سنسور پس از کسر شعاع R با ذخیره توقف مقایسه می‌شود. در حرکت مستقیم افق پیش‌بینی حداکثر ۰٫۸ ثانیه و محدود به فاصله تا مقصد میانی است.",example:"با [[v=0.2 m/s]]، ذخیره ۰٫۰۹ متر است؛ [[C=0.07 m]]، پس فرمان اولیه رد می‌شود.",note:1},
    {title:"Constrained local recovery",titleFa:"بازیابی محلی مقید",summary:"بهترین گزینه معتبر؛ بدون گزینه، توقف؛ حداکثر ۴۰ تیک.",equation:"u* = argmax J(u), u ∈ admissible DWA candidates\nu = (v, ω); empty set → (0,0)",explanation:"از میان کاندیدهای معتبر DWA، فقط مسیرهای واقع در فضای امن و حرکت‌های محدود به فاصله مقصد میانی پذیرفته می‌شوند. بیشترین امتیاز J انتخاب می‌شود؛ بازیابی محدود به ۴۰ تیک متوالی است.",example:"امتیازهای معتبر ۰٫۲ و ۰٫۵ → انتخاب ۰٫۵؛ بدون گزینه معتبر → توقف.",note:2}
  ]
};

export const formulaCount = (id: string) => formulas[id]?.length ?? 0;
export const formulaNote = (id: string, index: number) => formulas[id]?.[index]?.note ?? 0;

export default function MathExplorer({ id, snapshot, onSource, index, onSelect, guided = false }: { id: string; snapshot: SimulationSnapshot | null; onSource: (note: number) => void; index: number; onSelect: (index: number) => void; guided?: boolean }) {
  const items = formulas[id] ?? [];
  const item = items[index];
  if (!item) return null;
  const decision = snapshot?.local_planner.decision;
  const winner = decision && decision.selected !== null ? decision.candidates[decision.selected] : null;
  return <section className="math-explorer" aria-label="Mathematical foundations">
    {guided ? <h2 className="guided-formula-title" lang="fa" dir="rtl">{item.titleFa}</h2> : <div className="math-select">{items.map((formula,i)=><button key={formula.title} className="deck-button" aria-pressed={i===index} onClick={()=>onSelect(i)}>{formula.title}</button>)}</div>}
    <div className="math-formula" dir="ltr" aria-label="Mathematical formula">{item.equation}</div>
    <p className="lesson-detail math-explanation" lang="fa" dir="rtl"><PersianText text={guided ? item.summary : item.explanation}/></p>
    <div className="math-example" aria-label="Illustrative worked example"><small lang="fa" dir="rtl">{guided ? "مثال آموزشی · داده فرضی" : "WORKED EXAMPLE · illustrative"}</small><p lang="fa" dir="rtl"><PersianText text={item.example}/></p></div>
    {snapshot && <div className="math-live" aria-label="Measured Python values">
      <small lang={guided?"fa":"en"} dir={guided?"rtl":"ltr"}>{guided?"اندازه‌گیری واقعی Python":"LIVE PYTHON TELEMETRY"}</small>
      {guided ? <GuidedMathEvidence id={id} snapshot={snapshot}/> : <p>{id==="dwa" ? winner ? "P="+winner.progress.toFixed(3)+" · H="+winner.heading.toFixed(3)+" · C="+winner.clearance.toFixed(3)+" m · S="+winner.speed.toFixed(3)+" · J="+winner.score?.toFixed(3) : "No admissible selected candidate" :
          id==="integrated-mission" ? "Local: "+snapshot.local_supervisor.mode+" · recovery ticks: "+snapshot.local_supervisor.recovery_ticks+" · route: "+snapshot.navigation.status+" · B="+snapshot.robot.battery_percent.toFixed(2)+"%" :
          id==="battery-mission" ? "B="+snapshot.robot.battery_percent.toFixed(2)+"% · phase: "+snapshot.battery_mission.phase+" · reserve: "+(snapshot.battery_mission.return_estimate?.toFixed(2)??"—")+" pp · charged: "+snapshot.battery_mission.charged_percent.toFixed(2)+" pp" :
          id==="astar" ? "Route: "+snapshot.navigation.status+" · Cost: "+(snapshot.navigation.cost_m?.toFixed(2)??"—")+" m" :
          id==="occupancy-grid" ? "Scans: "+snapshot.occupancy.scan_count+" · Free: "+snapshot.occupancy.counts.free+" · Occupied: "+snapshot.occupancy.counts.occupied :
          id==="systematic-coverage" ? snapshot.coverage.cleaned_cell_count+" / "+snapshot.coverage.cleanable_cell_count+" cells · "+snapshot.metrics.coverage_percent.toFixed(1)+"%" :
          "v="+snapshot.robot.linear_velocity_mps.toFixed(3)+" m/s · ω="+snapshot.robot.angular_velocity_rps.toFixed(3)+" rad/s"}</p>}
    </div>}
    {!guided && <button className="deck-button" onClick={()=>onSource(item.note)}>Related Python code →</button>}
    {!guided && <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={"مثال عددی برای آموزش است؛ داده زنده از موتور Python دریافت می‌شود. پیوند کد به بلوک توضیحی مرتبط اشاره دارد."}/></p>}
  </section>;
}
