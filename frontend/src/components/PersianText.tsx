/** Preserve Persian paragraph direction and isolate technical Latin runs.
 * Authors can explicitly group a complete equation with [[...]].
 * The markers are never rendered; use literal text, not HTML injection.
 */
import type { ReactElement } from "react";

const technicalRun = /\[\[([\s\S]+?)\]\]|([A-Za-z\u0370-\u03ff][A-Za-z0-9\u0370-\u03ff_.*+\-]*(?:[ \t]+[A-Za-z0-9\u0370-\u03ff][A-Za-z0-9\u0370-\u03ff_.*+\-]*)*)/g;

export default function PersianText({text}:{text:string}) {
  const parts: (string | ReactElement)[] = [];
  let previous = 0;
  for (const match of text.matchAll(technicalRun)) {
    const start = match.index ?? 0;
    if (start > previous) parts.push(text.slice(previous, start));
    parts.push(<bdi key={start} lang="en" dir="ltr">{match[1] ?? match[2]}</bdi>);
    previous = start + match[0].length;
  }
  if (previous < text.length) parts.push(text.slice(previous));
  return <>{parts}</>;
}
