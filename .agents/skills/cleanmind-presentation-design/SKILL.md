---
name: cleanmind-presentation-design
description: Design and review the classroom presentation, chapter navigation, visual identity, interactive explanations, and responsive presentation UI.
---

# Presentation direction

Read the project specification, presentation plan and current handoff. Design for a 25–30 minute, three-person live classroom demonstration, not a generic telemetry dashboard.

- Give each chapter one learning outcome, a dominant visual and a short explanation. Progress from the actual robot problem through sensing, mapping, global planning, coverage, local avoidance, and energy management.
- Use intentional editorial typography, meaningful imagery, restrained accent colors and scene-specific composition. Avoid repeated interchangeable cards, tiny uppercase labels, decorative gradients and needless animation.
- Introduce theory before live execution; provide keyboard chapter navigation, presenter controls, a predictable reset, and a clear way to return to the demonstration.
- Reveal complexity progressively. Keep raw Python, parameters and detailed metrics available in an inspector, but prioritize readable explanations on a projector. Keep actual Python source and measured telemetry traceable to execution.
- Evaluate the complete experience on 16:9 projected layouts, common laptop resolutions and narrow screens. Check focus, legibility, color contrast, feedback, overflow, reduced motion and error recovery.
- Do not let a visual effect obscure a robot, obstacle, route, sensor measurement, or an algorithm's decision. Never animate fictitious robot intelligence in the frontend.
- Use the bundled typography and 3D skills when relevant. Compare the rendered result against the brief, not merely a successful build. Capture before/after screenshots and a live interaction trace.

Technology is unrestricted outside robot control and intelligence algorithms, which must be Python.

## Owner-approved layout and code direction

Right: Persian explanatory text, credits, key takeaway and controls. Left: dominant 3D model, experiment, or professional IDE-inspired code surface. Preserve this composition across opening and algorithm/perception chapters; stack explanation before visual on small screens. Code viewer is read-only, local, syntax-highlighted, with true line numbers, file path, copy, font-size and wrap controls, and teaching highlights. Prefer readable projected code over decorative mock IDE chrome; never imply line-by-line execution. Reuse the same viewer in the full lab. Capture actual opening and source-view screenshots.

## Guided classroom acceptance

Default to a fixed 16:9 slide canvas with a single Next/Previous flow. Advance internal reveals, automatic demos and related formula/code pairs before advancing chapters. Keep specialist controls in inspection or lab mode. Minimize projected prose and controls; never hide essential scientific caveats. Verify actual content bounds and rendered screenshots, including all steps at projector resolutions. The spoken scenario will be developed with the owner only after the software is complete.

## Excellence acceptance

Use docs/PRESENTATION_EXCELLENCE_ROADMAP.md and issue #30 as the design and release gate. Review every actual slide/step and identify what it teaches before changing visuals. Motion and 3D must communicate the real scientific state; preserve simplicity, projection readability and performance. Record before/after visual evidence and do not claim perfect quality based on build success.

## Latest owner clarification — lightweight expanded deck

[MINIMAL_CINEMATIC_STORYBOARD.md](docs/MINIMAL_CINEMATIC_STORYBOARD.md) is the proposed replacement page-level blueprint: 42 focused core pages / 30 minutes plus optional Q&A/lab, split explanation, execution, code and measured comparisons. Preserve the verified 14-chapter runtime until incremental replacement passes. The 16-page proposal is superseded as a design target. Eight narrative sections and 7/11/12-minute planned speaker groups; no claim of implementation or rehearsed timing. Start with a shared-session A* concept/arena/code slice, then expand. Real robot behavior and evidence override decorative effects.
