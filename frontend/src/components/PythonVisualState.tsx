import "./pythonVisualState.css";

export default function PythonVisualState({ subject, failed, retry, comparison = false, rendering = false }: {
  subject: string; failed: boolean; retry?: () => void; comparison?: boolean; rendering?: boolean;
}) {
  return <div className={"python-visual-state" + (comparison ? " python-comparison-state" : "")}
    data-python-visual={failed ? "failed" : rendering ? "rendering" : "pending"} lang="fa" dir="rtl">
    <strong>{subject}</strong>
    {failed ? <>
      <p role="alert">پاسخی از <bdi dir="ltr">Python</bdi> نرسید. نتیجه‌ای برای نمایش نداریم.</p>
      <button type="button" className="deck-button" onClick={retry}>تلاش دوباره</button>
    </> : <p role="status">{rendering ? "داده آماده است؛ در حال رسم نما…" : <>در حال آماده‌سازی داده‌های واقعی در <bdi dir="ltr">Python</bdi>…</>}</p>}
  </div>;
}
