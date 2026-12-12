import PersianText from "./components/PersianText";
import { SimulationFocusContext } from "./components/SimulationFocusContext";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize, RotateCcw, Box, FlaskConical } from "lucide-react";
import App from "./App";
import RobotReveal, { parts, type PartId } from "./components/RobotReveal";
import { presentationCredits } from "./presentationCredits";
import TechnicalGlossary from "./components/TechnicalGlossary";
import AlgorithmLesson from "./components/AlgorithmLesson";
import { formulaCount } from "./components/MathExplorer";
import AlgorithmBattle from "./components/AlgorithmBattle";
import RouteTournament from "./components/RouteTournament";
import IndustryChapter, { industryStepCount } from "./components/IndustryChapter";
import PerceptionChapter from "./components/PerceptionChapter";
import SensorAtlas from "./components/SensorAtlas";
import LocalizationChapter from "./components/LocalizationChapter";
import { lessons } from "./algorithmChapters";
import { storyboard } from "./storyboard";
import { reloadRevealToken, rememberRevealToken } from "./compactRevealCheckpoint";
import AlgorithmOverview from "./components/AlgorithmOverview";
import ClassroomCodeWalkthrough, {classroomCodeStepCount} from "./components/ClassroomCodeWalkthrough";
import SimulationGuide from "./components/SimulationGuide";
import AgendaChapter from "./components/AgendaChapter";
import FutureChapter from "./components/FutureChapter";
import ReferencesChapter from "./components/ReferencesChapter";
import FinalLiveLab from "./components/FinalLiveLab";
import AlgorithmEvolutionChapter from "./components/AlgorithmEvolutionChapter";
import ConclusionChapter from "./components/ConclusionChapter";
import "./presentation.css";
import "./components/guidedOpening.css";
import "./components/classroomPalette.css";
import GuidedAnatomyNarrative from "./components/GuidedAnatomyNarrative";

const viewParams = new URLSearchParams(location.search);
const viewMode = viewParams.get("view");
const compact = viewMode !== "inspect" && viewMode !== "study" && viewMode !== "lab";
const optionalLessons = new Set(["baseline-reactive-avoidance","systematic-coverage","astar","dwa","battery-mission","integrated-mission"]);
const simulationGuide = {id:"simulation-guide",name:"Simulation guide",core:true} as const;
type ClassroomChapter = (typeof storyboard)[number] | typeof simulationGuide;
const chapters: readonly ClassroomChapter[] = compact
  ? storyboard.filter(c=>!optionalLessons.has(c.id)).flatMap<ClassroomChapter>(c=>c.id==="sensor-atlas"?[c,simulationGuide]:[c])
  : storyboard;
const coreCount = chapters.filter(c=>c.core).length;
const total = chapters.length;
function stepsFor(index: number) {
  const id = chapters[index].id;
  if(compact && id==="evolution") return 1+classroomCodeStepCount;
  if(compact && (id==="occupancy-grid" || id==="perception")) return 2;
  if (id === "route-tournament") return 4;
  if (id === "sensor-atlas" || id === "references") return 4;
  if (id === "anatomy") return parts.length;
  if (id === "industry") return industryStepCount;
  if (id === "localization" || id === "perception" || id === "battle" || id === "future") return 3;
  const count = formulaCount(id);
  return count ? count + 2 : 1;
}
// Only core chapters and valid local reveal offsets can be restored.
function readCompactReturn(token: string | null) {
  const match = token?.match(/^([a-z0-9-]+)\.(0|[1-9][0-9]?)$/);
  if (!match) return null;
  const chapter = chapters.slice(0, coreCount).findIndex(item => item.id === match[1]);
  const step = Number(match[2]);
  return chapter >= 0 && step < stepsFor(chapter) ? {chapter, step} : null;
}
const compactDeckKey = compact ? chapters.slice(0,coreCount).map((item,i)=>`${item.id}:${stepsFor(i)}`).join("|") : "";
const compactReturn = compact ? readCompactReturn(
  viewParams.has("resume") ? viewParams.get("resume") : reloadRevealToken(compactDeckKey)
) : null;

// A single visible page index; internal chapter/reveal keys are implementation details.
const coreSlideStarts = chapters.slice(0,coreCount).map((_,i)=>1+chapters.slice(0,i).reduce((sum,__,j)=>sum+stepsFor(j),0));
const coreSlideCount = chapters.slice(0,coreCount).reduce((sum,_,i)=>sum+stepsFor(i),0);
const slideTitles:Record<string,string>={
  opening:"عنوان ارائه",agenda:"فهرست مطالب",industry:"تاریخچه و محصولات واقعی",anatomy:"کالبدشناسی ربات",
  perception:"ادراک و حسگرها","sensor-atlas":"تکامل حسگرها","simulation-guide":"راهنمای شبیه‌سازی","occupancy-grid":"نقشه‌سازی",
  localization:"موقعیت‌یابی و SLAM","baseline-reactive-avoidance":"حرکت واکنشی","systematic-coverage":"پوشش نظافت",
  astar:"مسیریابی A*","dwa":"کنترل محلی DWA","battery-mission":"بازگشت به شارژر","integrated-mission":"مأموریت خودمختار",
  evolution:compact?"الگوریتم‌های ربات":"تکامل الگوریتم‌ها","route-tournament":"رقابت مسیریابی",battle:"رقابت نظافت",future:"آینده هوش مصنوعی",
  conclusion:"جمع‌بندی","final-lab":"آزمایشگاه زنده",references:"منابع و مراجع",closing:"سپاسگزاری",pipeline:"چرخه هوشمندی",lab:"آزمایشگاه تخصصی"
};
const faNumber=(value:number)=>value.toLocaleString("fa-IR",{useGrouping:false});
const ease = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export function revealAt(seconds: number) {
  if (seconds < 0.7) return 0;
  if (seconds < 1.65) return ease((seconds - 0.7) / 0.95);
  if (seconds < 3.3) return 1;
  return 1 - ease((seconds - 3.3) / 1.5);
}

export default function Presentation() {
  const [step, setStep] = useState(compactReturn?.step ?? 0);
  const [scale, setScale] = useState(() => Math.min(innerWidth / 1920, innerHeight / 1080));
  const [chapter, setChapter] = useState(viewMode === "lab" ? total - 1 : compactReturn?.chapter ?? 0);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [progress, setProgress] = useState(compactReturn && chapters[compactReturn.chapter].id === "anatomy" ? 1 : 0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches && viewMode !== "lab" && !compactReturn);
  const [selected, setSelected] = useState<PartId>("lidar");
  const [fullscreenError, setFullscreenError] = useState("");
  const [simulationFocus,setSimulationFocus]=useState(false);
  const [labComparison,setLabComparison]=useState(false);
  const focusOwnsFullscreen=useRef(false);
  const focusActive=useRef(false);
  const focusNativeSeen=useRef(false);
  const focusTransition=useRef(false);
  const [focusBusy,setFocusBusy]=useState(false);
  const root = useRef<HTMLDivElement>(null);
  const chapterFooter = useRef<HTMLElement>(null);
  const chapterNav = useRef<HTMLElement>(null);
  const overview = useRef<HTMLDialogElement>(null);
  const current = chapters[chapter];
  const lesson = lessons.find(item => item.id === current.id);
  const inspection = viewMode === "inspect";
  const guided = !inspection && chapter < coreCount;
  const currentSlide = inspection ? chapter+1 : (coreSlideStarts[chapter]??0)+step;
  const visibleSlideCount = inspection ? coreCount : coreSlideCount;
  const stepCount = guided ? stepsFor(chapter) : 1;
  useLayoutEffect(()=>{
    if(!compact||chapter>=coreCount||step<0||step>=stepsFor(chapter))return;
    // Checkpoint committed reveal coordinates, never Python IDs, data or modes.
    rememberRevealToken(compactDeckKey,`${chapters[chapter].id}.${step}`);
  },[chapter,step]);
  useEffect(() => {
    if (!compact || !viewParams.has("resume")) return;
    const url = new URL(location.href);
    url.searchParams.delete("resume");
    history.replaceState(history.state, "", url);
  }, []);
  const canFocus=(current.id==="final-lab"||current.id==="route-tournament"||current.id==="battle"||current.id==="perception"&&(!guided||step<2)||!!lesson&&(!guided||step<2));
  useEffect(()=>{
    const changed=()=>{
      if(document.fullscreenElement){if(focusActive.current)focusNativeSeen.current=true;return;}
      if(focusActive.current&&focusNativeSeen.current){
        focusActive.current=false;
        focusNativeSeen.current=false;
        focusOwnsFullscreen.current=false;
        setSimulationFocus(false);
      }
    };
    document.addEventListener("fullscreenchange",changed);
    return ()=>document.removeEventListener("fullscreenchange",changed);
  },[]);
  async function toggleSimulationFocus(){
    if(focusTransition.current)return;
    focusTransition.current=true;
    setFocusBusy(true);
    try{
      if(focusActive.current){
        const owned=focusOwnsFullscreen.current;
        focusActive.current=false;
        focusNativeSeen.current=false;
        focusOwnsFullscreen.current=false;
        setSimulationFocus(false);
        if(owned&&document.fullscreenElement)await document.exitFullscreen().catch(()=>undefined);
        return;
      }
      focusActive.current=true;
      focusNativeSeen.current=!!document.fullscreenElement;
      focusOwnsFullscreen.current=false;
      setSimulationFocus(true);
      if(!document.fullscreenElement&&document.documentElement.requestFullscreen){
        focusOwnsFullscreen.current=true;
        try{
          await document.documentElement.requestFullscreen();
          if(focusActive.current&&document.fullscreenElement)focusNativeSeen.current=true;
        }catch{
          // In-deck focus remains available when native fullscreen is denied.
          focusOwnsFullscreen.current=false;
        }
      }
    }finally{
      focusTransition.current=false;
      setFocusBusy(false);
    }
  }
  useEffect(() => {
    const resize = () => setScale(Math.min(innerWidth / 1920, innerHeight / 1080));
    window.addEventListener("resize", resize);
    document.addEventListener("fullscreenchange", resize);
    return () => { window.removeEventListener("resize", resize); document.removeEventListener("fullscreenchange", resize); };
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    if (!reduced || !playing) return;
    // Stop only the opening replay, not an already stable inspection pose.
    setPlaying(false);
    setProgress(0);
  }, [reduced, playing]);

  useEffect(() => {
    if (!playing || chapter !== 0 || reduced) return;
    let elapsed = 0, last = 0, handle = 0;
    setProgress(0);
    const frame = (now: number) => {
      if (last) elapsed += Math.min(0.05, (now - last) / 1000);
      last = now;
      setProgress(revealAt(elapsed));
      if (elapsed < 4.8) handle = requestAnimationFrame(frame);
      else { setProgress(0); setPlaying(false); }
    };
    handle = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(handle);
  }, [playing, chapter, reduced]);

  function go(next: number, entryStep = 0) {
    const page = Math.max(0, Math.min(total - 1, next));
    setLabComparison(false);
    if (page === chapter) { setStep(entryStep); return; }
    setPlaying(false);
    setChapter(page);
    setStep(entryStep);
    setProgress(chapters[page].id === "anatomy" ? 1 : 0);
  }

  function switchDeck() {
    const params = new URLSearchParams();
    if (compact) {
      params.set("view", "study");
      if (chapter < coreCount) params.set("return", `${current.id}.${step}`);
    } else {
      const cursor = viewMode === "study" ? viewParams.get("return") : null;
      if (cursor) params.set("resume", cursor);
    }
    const query = params.toString();
    location.assign(query ? "/?" + query : "/");
  }

  function advance() {
    // A burst can queue more updates before React paints the next step.
    if (guided && step + 1 < stepCount) setStep(s => Math.min(stepCount - 1, s + 1));
    else if (chapter !== coreCount - 1 && chapter < total - 1) go(chapter + 1);
  }
  function retreat() {
    if (guided && step > 0) setStep(s => Math.max(0, s - 1));
    else if (chapter > 0) go(chapter - 1, guided ? stepsFor(chapter - 1) - 1 : 0);
  }
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if(simulationFocus){if(event.key==="Escape"){event.preventDefault();void toggleSimulationFocus();}return;}
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      const inChapterControls = target instanceof HTMLButtonElement && chapterFooter.current?.contains(target);
      const fromHeader = target instanceof HTMLElement && !!target.closest(".deck-header");
      // Presenter remotes send PageUp/PageDown even when a demonstration button has focus.
      // Keep Enter, Space, arrows and input/select/modals under their existing local controls.
      const fromSlideButton = target instanceof HTMLButtonElement && !!target.closest(".deck-stage") &&
        (event.key === "PageDown" || event.key === "PageUp");
      if (guided && (fromHeader || fromSlideButton) && !document.querySelector("dialog[open]") &&
          ["ArrowLeft","PageDown","ArrowRight","PageUp","Home"].includes(event.key)) {
        event.preventDefault();
        if(event.repeat)return;
        if(event.key==="Home")go(0);
        else if(event.key==="ArrowLeft"||event.key==="PageDown")advance();
        else retreat();
        return;
      }
      if (!inChapterControls && target instanceof HTMLElement &&
          (target.isContentEditable || target.closest("input, select, textarea, button, a, dialog"))) return;
      if (guided && ["ArrowLeft","PageDown","ArrowRight","PageUp","Home"," "].includes(event.key)) {
        if (event.key === " " && target instanceof HTMLButtonElement) return;
        event.preventDefault();
        if (event.repeat) return;
        if (event.key === "Home") { if (chapter === 0) setStep(0); else go(0); }
        else if (["ArrowLeft","PageDown"," "].includes(event.key)) advance();
        else retreat();
        return;
      }
      let next: number;
      if (event.key === "ArrowLeft" || event.key === "PageDown") next = chapter + 1;
      else if (event.key === "ArrowRight" || event.key === "PageUp") next = chapter - 1;
      else if (event.key === "Home") next = 0;
      else return;
      event.preventDefault();
      const page = Math.max(0, Math.min(chapter < coreCount ? coreCount - 1 : total - 1, next));
      go(page);
      if (inChapterControls) chapterNav.current?.querySelectorAll("button")[page]?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [chapter, step, guided, stepCount, simulationFocus]);

  async function fullscreen() {
    try {
      setFullscreenError("");
      if (document.fullscreenElement) await document.exitFullscreen();
      else await (guided ? document.documentElement : root.current)?.requestFullscreen();
    } catch { setFullscreenError("تمام‌صفحه فعال نشد؛ می‌توانید از کنترل تمام‌صفحهٔ مرورگر استفاده کنید."); }
  }

  const activePart = guided && current.id === "anatomy" ? parts[step].id : selected;
  const part = parts.find(p => p.id === activePart)!;
  return <SimulationFocusContext.Provider value={{active:simulationFocus,busy:focusBusy,toggle:toggleSimulationFocus}}>
  <div className={"presentation-root"+(guided?" guided-deck":"")} style={guided?{transform:`translate(-50%, -50%) scale(${scale})`}:undefined} data-slide-step={step+1} data-reveal-parity={currentSlide%2===0?"even":"odd"} data-simulation-focus={simulationFocus?"true":"false"} lang="fa" dir="rtl" ref={root}>
    <header className="deck-header">
      <button className="deck-brand" lang="en" dir="ltr" onClick={() => go(0)} aria-label="Return to opening"><Box size={21} /> CLEANMIND <span>AI LAB</span></button>
      <span className="deck-course">
        <span hidden={guided && !!fullscreenError}>هوش مصنوعی و تحول دیجیتال</span>
        {guided && <span className="deck-fullscreen-status" aria-live="polite" aria-atomic="true">{fullscreenError}</span>}
      </span>
      <div className="deck-header-actions">{canFocus&&(current.id!=="final-lab"||labComparison)&&<button className="deck-button simulation-focus-toggle" aria-label="Toggle simulation fullscreen" aria-pressed={simulationFocus} disabled={focusBusy} onClick={()=>void toggleSimulationFocus()}><Maximize size={17}/>{simulationFocus?"خروج از شبیه‌سازی تمام‌صفحه":"شبیه‌سازی تمام‌صفحه"}</button>}{current.id==="final-lab"&&<button type="button" className="deck-button lab-mode-switch" aria-label="Switch laboratory mode" aria-pressed={labComparison} onClick={()=>setLabComparison(value=>!value)}>{labComparison?"آزمایش زنده":"مقایسه الگوریتم‌ها"}</button>}<button className="deck-button" onClick={()=>overview.current?.showModal()} aria-label="Open chapter overview">فهرست اسلایدها</button><TechnicalGlossary /><button className="deck-button" onClick={() => void fullscreen()} aria-label="Toggle fullscreen"><Maximize size={17} /> تمام‌صفحه</button></div>
    </header>
    {!guided && fullscreenError && <p role="status" className="deck-notice">{fullscreenError}</p>}
    <dialog className="deck-overview" ref={overview} aria-label="Chapter overview" onKeyDown={event=>{event.stopPropagation();if(event.key==="Escape"){event.preventDefault();overview.current?.close();}}}>
      <div className="overview-heading"><h2>فهرست اسلایدها</h2><button className="deck-button" onClick={()=>overview.current?.close()}>بستن</button></div>
      <div className="overview-chapters slide-overview-grid">
        {chapters.slice(0,coreCount).map((c,i)=>{
          const first=inspection?i+1:coreSlideStarts[i];
          const last=inspection?first:first+stepsFor(i)-1;
          return <button key={c.id} aria-label={c.name} aria-current={i===chapter?"step":undefined} data-first-slide={first} data-last-slide={last} onClick={()=>{overview.current?.close();go(i);}}><span>{first===last?faNumber(first):faNumber(first)+"–"+faNumber(last)}</span><bdi dir="auto">{slideTitles[c.id]??c.name}</bdi></button>;
        })}
      </div>
      <section><h3>ضمیمه</h3><div className="overview-chapters"><button aria-label={compact?"Open detailed study":"Return to compact presentation"} onClick={switchDeck}><span>+</span><bdi dir="rtl">{compact?"جزئیات الگوریتم‌ها و کد":"بازگشت به ارائه کوتاه"}</bdi></button>{chapters.slice(coreCount).map((c,i)=><button key={c.id} aria-label={c.name} onClick={()=>{overview.current?.close();go(coreCount+i);}}><span>A{i+1}</span><bdi dir="auto">{slideTitles[c.id]??c.name}</bdi></button>)}</div></section>
    </dialog>
    {current.id === "opening" || current.id === "anatomy" ? <main key={current.id} className={"deck-stage reveal-stage"+(current.id==="opening"?" opening-stage":"")} aria-label={current.name}>
      <div className="reveal-copy">
        <p className="deck-kicker">{chapter === 0 ? "THE INTELLIGENCE INSIDE" : "THE ROBOT ANATOMY"}</p>
        {guided && current.id==="opening" ? <h1 className="guided-opening-title" lang="fa" dir="rtl">هوش<br/><em>در حرکت.</em></h1> : guided && current.id==="anatomy" ? <h1 className="guided-anatomy-title" lang="fa" dir="rtl">کالبدشناسی<br/><em>ربات هوشمند</em></h1> : <h1 lang="en" dir="ltr">{chapter === 0 ? <>Intelligence<br/>in <em>motion.</em></> : <>Inside the<br/><em>machine.</em></>}</h1>}
        <p dir="rtl" lang="fa" className="deck-fa"><PersianText text={chapter === 0 ? "طراحی و شبیه‌سازی جاروبرقی هوشمند" : "از سنسورها تا تصمیم‌گیری و حرکت"}/></p>
        {chapter === 0 ? <>
          <p className="deck-lead" lang="fa" dir="rtl">چگونه ربات به‌جای حرکت بی‌هدف، نظافت را برنامه‌ریزی می‌کند؟ این چرخه را با الگوریتم‌های واقعی <bdi lang="en" dir="ltr">Python</bdi> شبیه‌سازی و اندازه‌گیری می‌کنیم.</p>
          <div className="deck-credits" dir="rtl" lang="fa" aria-label="Presentation credits">
            <div><span>ارائه‌دهندگان</span><ul>{presentationCredits.presenters.map(name => <li key={name}>{name}</li>)}</ul></div>
            <div><span>استاد درس</span><strong>{presentationCredits.instructor}</strong><small>{presentationCredits.course}</small></div>
          </div>
          <button className="deck-primary" onClick={advance}>شروع ارائه <ArrowLeft size={19}/></button>
        </> : <>
          <div className="part-list" aria-label="Robot components">{parts.map(p => <button key={p.id} aria-pressed={p.id === selected} onClick={() => { setSelected(p.id); setProgress(1); }}>
            <i style={{ background: p.color }} />{p.name}
          </button>)}</div>
          {guided ? <GuidedAnatomyNarrative active={activePart}/> : <div className="part-description"><strong>{part.name}</strong><p dir="rtl" lang="fa"><PersianText text={part.fa}/></p></div>}
        </>}
        <p className="deck-small" lang="fa" dir="rtl"><PersianText text={"مدل سه‌بعدی آموزشی؛ بازنمایی یک محصول تجاری مشخص نیست."}/></p>
      </div>
      <div className="reveal-visual">
        <span className="visual-index">CM / 01 <span>·</span> INTERACTIVE 3D</span>
        <div className="robot-reveal" aria-label="Interactive three dimensional robot"><RobotReveal guided={guided} classroomSchematic={guided&&current.id==="anatomy"} progress={progress} selected={current.id === "anatomy" ? activePart : null} /></div>
        <div className="reveal-controls">
          {chapter === 0 && <button className="deck-button" disabled={playing || reduced} onClick={() => setPlaying(true)}><RotateCcw size={16}/> Replay reveal</button>}
          <button className="deck-button" onClick={() => { setPlaying(false); setProgress(1); }}>Explode</button>
          <button className="deck-button" onClick={() => { setPlaying(false); setProgress(0); }}>Assemble</button>
          <label className="reveal-range">Separation<input aria-label="Part separation" type="range" dir="ltr" min="0" max="1" step="0.01" value={progress} onChange={event => { setPlaying(false); setProgress(Number(event.target.value)); }} /></label>
          <output aria-label="Assembly state">{playing ? "Animating" : progress === 0 ? "Assembled" : progress === 1 ? "Exploded" : "Inspecting"}</output>
        </div>
      </div>
    </main> : current.id === "agenda" ? <AgendaChapter /> : current.id === "pipeline" ? <main className="deck-stage loop-stage">
      <p className="deck-kicker">APPENDIX / AUTONOMY PIPELINE</p>
      <h1 lang="en" dir="ltr">From <em>perception</em> to action.</h1>
      <p className="deck-fa" dir="rtl" lang="fa"><PersianText text={"ربات با دریافت اطلاعات، ساخت نقشه و انتخاب مسیر تصمیم می‌گیرد."}/></p>
      <div className="loop-diagram">{["Sense", "Map", "Plan", "Act"].map((item, index) => <div key={item}><span>0{index + 1}</span><strong>{item}</strong><p lang="fa" dir="rtl"><PersianText text={["دریافت فاصله از سنسورها", "تخمین وضعیت سلول‌های نقشه", "انتخاب مسیر و ناحیه نظافت", "ارسال فرمان حرکت"][index]}/></p></div>)}</div>
      <p className="deck-lead" lang="fa" dir="rtl">در آزمایشگاه، الگوریتم‌های واقعی <bdi lang="en" dir="ltr">Python</bdi> را جداگانه یا در مأموریت ترکیبی اجرا می‌کنیم؛ موفقیت در همه محیط‌ها تضمین نمی‌شود.</p>
      <button className="deck-primary" onClick={() => go(total - 1)}><FlaskConical size={20}/> آزمایشگاه کامل <ArrowLeft size={19}/></button>
    </main> : current.id === "industry" ? <IndustryChapter guidedStep={guided?step:undefined} /> : current.id === "perception" ? <PerceptionChapter guidedStep={guided?step:undefined} /> : current.id === "sensor-atlas" ? <SensorAtlas guidedStep={guided?step:undefined} /> : current.id === "simulation-guide" ? <SimulationGuide/> : current.id === "localization" ? <LocalizationChapter guidedStep={guided?step:undefined} /> : lesson ? <AlgorithmLesson key={lesson.id} lesson={lesson} number={currentSlide} guidedStep={guided?step:undefined} /> : current.id === "evolution" ? (compact ? (step===0?<AlgorithmOverview/>:<ClassroomCodeWalkthrough index={step-1}/>) : <AlgorithmEvolutionChapter guided={guided}/>) : current.id === "final-lab" ? (labComparison?<AlgorithmBattle labMode reducedMotion={reduced}/>:<FinalLiveLab />) : current.id === "references" ? <ReferencesChapter guidedStep={guided?step:undefined} /> : current.id === "closing" ? <main className="deck-stage closing-stage" aria-label="Thank you"><div lang="fa" dir="rtl"><p className="deck-kicker">CLEANMIND AI LAB</p><h1>از توجه شما<br/><em>سپاسگزاریم.</em></h1><p>پرسش و پاسخ</p><div className="closing-source" aria-label="Public project source"><span>کد منبع و مستندات علمی</span><bdi dir="ltr">github.com/mohammadrezamie/cleanmind-ai-lab</bdi></div></div></main> : current.id === "route-tournament" ? <RouteTournament guidedStep={guided?step:undefined} immersive={simulationFocus} reducedMotion={reduced} /> : current.id === "battle" ? <AlgorithmBattle guidedStep={guided?step:undefined} reducedMotion={reduced} /> : current.id === "future" ? <FutureChapter guidedStep={guided?step:undefined} /> : current.id === "conclusion" ? <ConclusionChapter guided={guided} onLab={()=>go(chapters.findIndex(c=>c.id==="final-lab"))} /> : <main className="deck-lab"><p className="deck-notice" lang="fa" dir="rtl"><PersianText text="آزمایشگاه Python؛ بازگشت به اسلایدها این جلسه آزمایش را پایان می‌دهد."/></p><App /></main>}
    <footer className="deck-footer" ref={chapterFooter}>
      <button className="deck-button" disabled={chapter === 0 && step === 0} onClick={retreat}><ArrowRight size={17}/> قبلی</button>
      <nav ref={chapterNav} aria-label="Presentation chapters">{chapters.map((c, i) => <button key={c.id} title={c.name} aria-label={c.name} aria-current={chapter === i ? "step" : undefined} className={i>=coreCount?"appendix-tab":""} onClick={() => go(i)}>{i<coreCount?(i+1).toLocaleString("fa-IR",{minimumIntegerDigits:2,useGrouping:false}):"A"+(i-coreCount+1)}</button>)}</nav>
      {guided && <span className="guided-step-count" aria-label="Slide step">{step+1} / {stepCount}</span>}
      <span className="chapter-count" aria-label="Slide number" data-slide-number={chapter<coreCount?currentSlide:undefined}>{chapter<coreCount?"اسلاید "+faNumber(currentSlide)+" از "+faNumber(visibleSlideCount):"ضمیمه"}</span>
      <button className="deck-button" disabled={(chapter === total - 1 || chapter === coreCount - 1) && step+1 >= stepCount} onClick={advance}>بعدی <ArrowLeft size={17}/></button>
    </footer>
  </div></SimulationFocusContext.Provider>;
}
