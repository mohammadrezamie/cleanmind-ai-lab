# Inspect the live mapping lesson's Python source

The first two guided mapping views keep the existing map and simulation.
Presenters can optionally open the mapping code explanation from either view.
It adds no slide or required reveal. Returning to the map preserves the
active session and its measured state; the code view sends no simulation
commands.

Four controls highlight the exact scan loop, free-ray update, hit branch,
and per-scan evidence update in the locally served implementation of
`OccupancyGrid.update_scan`. Highlights explain the code; they do not
represent the current Python execution line. Missing anchors are reported
rather than highlighting an unrelated line. The source stays left-to-right
and the explanations are Persian.

The local source request is independent of the simulation. An unavailable
or malformed response leaves the lesson running and can be retried from
the source view. No fabricated measurement or fallback source is shown.
