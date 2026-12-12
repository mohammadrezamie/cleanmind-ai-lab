import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Clipboard, Code2, Minus, Plus, WrapText } from "lucide-react";
import Prism from "prismjs";
import "prismjs/components/prism-python";
import type { AlgorithmSource } from "../types";
import "./python-editor.css";

type Segment = { text: string; kind: string };
type TokenInput = string | Prism.Token | (string | Prism.Token)[];
const scrollKeys=new Set(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "]);

// Tokenize the complete source before splitting lines so multiline Python
// strings/comments retain their syntax. Render plain React text, never HTML.
function highlightLines(code: string): Segment[][] {
  const lines: Segment[][] = [[]];
  function append(text: string, kind: string) {
    const pieces = text.split("\n");
    pieces.forEach((piece, i) => {
      if (i) lines.push([]);
      if (piece) lines[lines.length - 1].push({text: piece, kind});
    });
  }
  function visit(token: TokenInput, kind = "plain") {
    if (typeof token === "string") append(token, kind);
    else if (Array.isArray(token)) token.forEach(child => visit(child, kind));
    else visit(token.content, token.type);
  }
  visit(Prism.tokenize(code, Prism.languages.python));
  return lines;
}

export default function PythonEditor({source, activeLine = -1, activeRange, label = "Actual Python source", compact = false, guided = false, sourceFailed = false, onRetry}: {
  source: AlgorithmSource | null;
  activeLine?: number;
  activeRange?: readonly [number,number];
  label?: string;
  compact?: boolean;
  guided?: boolean;
  sourceFailed?: boolean;
  onRetry?: ()=>void;
}) {
  const code = source?.code ?? "";
  const lines = useMemo(() => highlightLines(code), [code]);
  const [size, setSize] = useState(compact ? 13 : 16);
  const [wrap, setWrap] = useState(false);
  const [copyState, setCopyState] = useState<"idle"|"copied"|"failed">("idle");
  const box = useRef<HTMLDivElement>(null);
  const retryButton=useRef<HTMLButtonElement>(null);
  const restoreRetryFocus=useRef(false);
  useEffect(()=>{
    if(!restoreRetryFocus.current||(!source&&!sourceFailed))return;
    restoreRetryFocus.current=false;
    if(document.activeElement!==document.body)return;
    const target=source?box.current:retryButton.current;
    target?.focus({preventScroll:true});
  },[source,sourceFailed]);
  const filename = source?.path.split("/").pop() ?? "source.py";
  const firstActive=activeRange?.[0]??activeLine;
  const lastActive=activeRange?.[1]??activeLine;
  useEffect(() => {
    const pane = box.current;
    const selected = pane?.querySelector<HTMLElement>("[data-highlight=true]");
    if (pane && selected) pane.scrollTop = firstActive===0?0:Math.max(0, selected.offsetTop - pane.clientHeight / 3);
  }, [firstActive, lastActive, code, size, wrap]);
  useEffect(() => { setCopyState("idle"); }, [code]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch { setCopyState("failed"); }
  }
  return <section className={"python-editor"+(compact?" python-editor-compact":"")} dir="ltr" lang="en" aria-label="Python code viewer">
    <header className="ide-topbar">
      <span className="ide-file-tab"><Code2 size={16} aria-hidden="true"/>{filename}</span>
      <span className="ide-readonly">PYTHON · READ ONLY</span>
      <div className="ide-actions">
        <button type="button" aria-label="Decrease code font size" title="Smaller code" disabled={size<=12} onClick={()=>setSize(s=>s-1)}><Minus size={15}/></button>
        <span className="ide-font-size" aria-label="Code font size">{size}px</span>
        <button type="button" aria-label="Increase code font size" title="Larger code" disabled={size>=24} onClick={()=>setSize(s=>s+1)}><Plus size={15}/></button>
        <button type="button" aria-label="Wrap code lines" title="Wrap lines" aria-pressed={wrap} onClick={()=>setWrap(v=>!v)}><WrapText size={16}/></button>
        <button type="button" aria-label="Copy Python source" title="Copy exact source" disabled={!source} onClick={()=>void copy()}>{copyState==="copied"?<Check size={16}/>:<Clipboard size={16}/>}</button>
      </div>
    </header>
    <div className="ide-breadcrumb" title={source?.path}>{source?.path ?? "Waiting for Python source…"}</div>
    <div className={"lesson-code code-window ide-scroll"+(wrap||guided?" ide-wrap":"")} ref={box} dir="ltr" role="region" aria-label={label} aria-busy={!source&&!sourceFailed} tabIndex={guided?-1:0} style={{fontSize:size}}
      onKeyDown={event=>{
        // A focused inspection pane owns its scroll keys. Preserve normal
        // text selection and browser shortcuts, and never move the deck.
        if(guided||event.target!==event.currentTarget||event.altKey||event.ctrlKey||event.metaKey||
          (event.shiftKey&&event.key!==" ")||!scrollKeys.has(event.key))return;
        event.preventDefault();event.stopPropagation();
        const pane=event.currentTarget, page=Math.max(40,pane.clientHeight-32);
        if(event.key==="Home"){pane.scrollTop=0;return;}
        if(event.key==="End"){pane.scrollTop=pane.scrollHeight;return;}
        if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
          pane.scrollLeft+=(event.key==="ArrowLeft"?-1:1)*40;return;
        }
        const backward=event.key==="PageUp"||event.key==="ArrowUp"||event.shiftKey;
        pane.scrollTop+=(backward?-1:1)*(event.key.startsWith("Arrow")?36:page);
      }}>
      {source ? lines.map((segments,i)=><div className="ide-line" dir="ltr" key={i} data-highlight={firstActive>=0&&i>=firstActive&&i<=lastActive}>
        <span className="ide-line-number" aria-hidden="true">{source.line_start+i}</span>
        <code className="ide-line-text" dir="ltr">{segments.length?segments.map((segment,j)=><span key={j} className={"syntax-"+segment.kind}>{segment.text}</span>):" "}</code>
      </div>) : sourceFailed&&onRetry?<div className="ide-empty ide-recovery" lang="fa" dir="rtl">
        <p role="alert">کد پایتون این بخش دریافت نشد؛ نتیجهٔ شبیه‌سازی پاک نمی‌شود.</p>
        <button ref={retryButton} type="button" className="deck-button" onClick={event=>{
          restoreRetryFocus.current=event.detail===0;
          onRetry();
        }}>دریافت دوبارهٔ کد پایتون</button>
      </div>:<p className="ide-empty">Waiting for the local Python source…</p>}
    </div>
    <footer className="ide-status">
      <span>Actual Python source</span>
      <span>{source?"Ln "+(firstActive>=0?source.line_start+firstActive:source.line_start)+(activeRange?"–"+(source.line_start+lastActive):"")+" · "+source.line_start+"–"+source.line_end:"—"}</span>
      <span role="status">{copyState==="copied"?"Copied":copyState==="failed"?"Copy unavailable; select text":"UTF-8"}</span>
    </footer>
  </section>;
}
