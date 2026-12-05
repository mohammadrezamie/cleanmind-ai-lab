import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize, RotateCcw, Box, FlaskConical } from "lucide-react";
import App from "./App";
import RobotReveal, { parts, type PartId } from "./components/RobotReveal";
import { presentationCredits } from "./presentationCredits";
import TechnicalGlossary from "./components/TechnicalGlossary";
import AlgorithmLesson from "./components/AlgorithmLesson";
import { lessons } from "./algorithmChapters";
import "./presentation.css";

const chapters = ["Opening", "Robot anatomy", "Intelligence loop", ...lessons.map(lesson => lesson.title), "Live laboratory"];
const total = chapters.length;
const ease = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export function revealAt(seconds: number) {
  if (seconds < 0.7) return 0;
  if (seconds < 1.65) return ease((seconds - 0.7) / 0.95);
  if (seconds < 3.3) return 1;
  return 1 - ease((seconds - 3.3) / 1.5);
}

export default function Presentation() {
  const [chapter, setChapter] = useState(() => new URLSearchParams(location.search).get("view") === "lab" ? total - 1 : 0);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !new URLSearchParams(location.search).has("view"));
  const [selected, setSelected] = useState<PartId>("lidar");
  const [fullscreenError, setFullscreenError] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const chapterFooter = useRef<HTMLElement>(null);
  const chapterNav = useRef<HTMLElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => { setReduced(query.matches); if (query.matches) { setPlaying(false); setProgress(0); } };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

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

  function go(next: number) {
    const page = Math.max(0, Math.min(total - 1, next));
    if (page === chapter) return;
    setPlaying(false);
    setChapter(page);
    setProgress(page === 1 ? 1 : 0);
  }

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      const inChapterControls = target instanceof HTMLButtonElement && chapterFooter.current?.contains(target);
      if (!inChapterControls && target instanceof HTMLElement &&
          (target.isContentEditable || target.closest("input, select, textarea, button, a, dialog"))) return;
      let next: number;
      if (event.key === "ArrowRight" || event.key === "PageDown") next = chapter + 1;
      else if (event.key === "ArrowLeft" || event.key === "PageUp") next = chapter - 1;
      else if (event.key === "Home") next = 0;
      else return;
      event.preventDefault();
      const page = Math.max(0, Math.min(total - 1, next));
      go(page);
      if (inChapterControls) chapterNav.current?.querySelectorAll("button")[page]?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [chapter]);

  async function fullscreen() {
    try {
      setFullscreenError("");
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.current?.requestFullscreen();
    } catch { setFullscreenError("Fullscreen unavailable in this browser. Use the browser's fullscreen control."); }
  }

  const part = parts.find(p => p.id === selected)!;
  return <div className="presentation-root" ref={root}>
    <header className="deck-header">
      <button className="deck-brand" onClick={() => go(0)} aria-label="Return to opening"><Box size={21} /> CLEANMIND <span>AI LAB</span></button>
      <span className="deck-course">ARTIFICIAL INTELLIGENCE & DIGITAL TRANSFORMATION</span>
      <div className="deck-header-actions"><TechnicalGlossary /><button className="deck-button" onClick={() => void fullscreen()} aria-label="Toggle fullscreen"><Maximize size={17} /> Fullscreen</button></div>
    </header>
    {fullscreenError && <p role="status" className="deck-notice">{fullscreenError}</p>}
    {chapter === 0 || chapter === 1 ? <main className="deck-stage reveal-stage" aria-label={chapters[chapter]}>
      <div className="reveal-copy">
        <p className="deck-kicker">0{chapter + 1} / {chapter === 0 ? "THE INTELLIGENCE INSIDE" : "THE ROBOT ANATOMY"}</p>
        <h1>{chapter === 0 ? <>Intelligence<br/>in <em>motion.</em></> : <>Inside the<br/><em>machine.</em></>}</h1>
        <p dir="rtl" lang="fa" className="deck-fa">{chapter === 0 ? "هوش پنهان در یک جاروبرقی خودمختار" : "از سنسورها تا تصمیم‌گیری و حرکت"}</p>
        {chapter === 0 ? <>
          <p className="deck-lead" lang="fa" dir="rtl">یک ربات، هزاران تصمیم؛ از دریافت اطلاعات سنسورها تا مسیریابی و نظافت خودکار با الگوریتم‌های واقعی <bdi dir="ltr">Python</bdi>.</p>
          <div className="deck-credits" dir="rtl" lang="fa" aria-label="Presentation credits">
            <div><span>ارائه‌دهندگان</span><ul>{presentationCredits.presenters.map(name => <li key={name}>{name}</li>)}</ul></div>
            <div><span>استاد درس</span><strong>{presentationCredits.instructor}</strong><small>{presentationCredits.course}</small></div>
          </div>
          <button className="deck-primary" onClick={() => go(1)}>Begin presentation <ArrowRight size={19}/></button>
        </> : <>
          <div className="part-list" aria-label="Robot components">{parts.map(p => <button key={p.id} aria-pressed={p.id === selected} onClick={() => { setSelected(p.id); setProgress(1); }}>
            <i style={{ background: p.color }} />{p.name}
          </button>)}</div>
          <div className="part-description"><strong>{part.name}</strong><p dir="rtl" lang="fa">{part.fa}</p></div>
        </>}
        <p className="deck-small" lang="fa" dir="rtl">مدل سه‌بعدی آموزشی؛ بازنمایی یک محصول تجاری مشخص نیست.</p>
      </div>
      <div className="reveal-visual">
        <span className="visual-index">CM / 01 <span>·</span> INTERACTIVE 3D</span>
        <div className="robot-reveal" aria-label="Interactive three dimensional robot"><RobotReveal progress={progress} selected={chapter === 1 ? selected : null} /></div>
        <div className="reveal-controls">
          {chapter === 0 && <button className="deck-button" disabled={playing || reduced} onClick={() => setPlaying(true)}><RotateCcw size={16}/> Replay reveal</button>}
          <button className="deck-button" onClick={() => { setPlaying(false); setProgress(1); }}>Explode</button>
          <button className="deck-button" onClick={() => { setPlaying(false); setProgress(0); }}>Assemble</button>
          <label className="reveal-range">Separation<input aria-label="Part separation" type="range" min="0" max="1" step="0.01" value={progress} onChange={event => { setPlaying(false); setProgress(Number(event.target.value)); }} /></label>
          <output aria-label="Assembly state">{playing ? "Animating" : progress === 0 ? "Assembled" : progress === 1 ? "Exploded" : "Inspecting"}</output>
        </div>
      </div>
    </main> : chapter === 2 ? <main className="deck-stage loop-stage">
      <p className="deck-kicker">03 / AUTONOMY PIPELINE</p>
      <h1>From <em>perception</em> to action.</h1>
      <p className="deck-fa" dir="rtl" lang="fa">ربات با دریافت اطلاعات، ساخت نقشه و انتخاب مسیر تصمیم می‌گیرد.</p>
      <div className="loop-diagram">{["Sense", "Map", "Plan", "Act"].map((item, index) => <div key={item}><span>0{index + 1}</span><strong>{item}</strong><p lang="fa" dir="rtl">{["دریافت فاصله از سنسورها", "تخمین وضعیت سلول‌های نقشه", "انتخاب مسیر و ناحیه نظافت", "ارسال فرمان حرکت"][index]}</p></div>)}</div>
      <p className="deck-lead" lang="fa" dir="rtl">در آزمایشگاه، الگوریتم‌های واقعی <bdi dir="ltr">Python</bdi> را جداگانه اجرا می‌کنیم. مأموریت یکپارچه خودمختار هنوز در حال توسعه است.</p>
      <button className="deck-primary" onClick={() => go(total - 1)}><FlaskConical size={20}/> Open live laboratory <ArrowRight size={19}/></button>
    </main> : chapter < total - 1 ? <AlgorithmLesson key={lessons[chapter - 3].id} lesson={lessons[chapter - 3]} number={chapter + 1} /> : <main className="deck-lab"><p className="deck-notice">Live Python laboratory · returning to a slide ends this lab session. Persistent chapter sessions are a later milestone.</p><App /></main>}
    <footer className="deck-footer" ref={chapterFooter}>
      <button className="deck-button" disabled={chapter === 0} onClick={() => go(chapter - 1)}><ArrowLeft size={17}/> Previous</button>
      <nav aria-label="Presentation chapters" ref={chapterNav}>{chapters.map((name, i) => <button key={name} title={name} aria-label={name} aria-current={chapter === i ? "step" : undefined} onClick={() => go(i)}>{String(i + 1).padStart(2, "0")}</button>)}</nav>
      <span className="chapter-count">{chapter + 1} / {total}</span>
      <button className="deck-button" disabled={chapter === total - 1} onClick={() => go(chapter + 1)}>Next <ArrowRight size={17}/></button>
    </footer>
  </div>;
}
