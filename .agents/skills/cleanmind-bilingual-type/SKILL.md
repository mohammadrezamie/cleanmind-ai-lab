---
name: cleanmind-bilingual-type
description: Select and validate Persian and English fonts, mixed-direction text, projector typography, technical identifiers, and offline font delivery.
---

# Bilingual typography

Use alongside international-typography and font-loading-and-performance. Read existing UI tokens and font manifests before changing them.

- Compare licensed locally available Persian, Latin and monospace faces using actual presentation content. Candidate families include Vazirmatn, Estedad, Inter and JetBrains Mono; these are evaluation candidates, not required design choices.
- Define display, body, caption, numeric and code tokens with deliberate scale, leading and weight. Optimize for reading from the back of a classroom, rather than a dense desktop dashboard.
- Set lang and dir explicitly. Use logical CSS properties, bidi isolation and LTR code/equations/technical identifiers; do not mirror the robot map or mathematical coordinates when switching language.
- Check Persian Yeh/Kaf, ZWNJ, punctuation, mixed Latin algorithm names, numbers, URL wrapping, copy/paste, input caret and glyph coverage. Do not transliterate or translate standard technical identifiers unnecessarily.
- Bundle only legally redistributable WOFF2 assets; preserve licenses and avoid network-dependent font loading in the final presentation. Measure layout shifts and fallback legibility with networking disabled.
- Review actual screenshots in both languages and themes at projection and laptop widths. Record font names, sources, licenses, and untested cases. Do not claim physical projector testing unless performed.

## Owner clarification

Preserve technical English names and provide accurate, natural Persian explanations, not literal translated replacements. Maintain canonical glossary and credits data; use bidi isolation for embedded English tokens. Review real text and line breaks with the local Manrope and Vazirmatn fonts.

## Direction acceptance gate

Persian blocks are explicitly lang=fa, dir=rtl and right-aligned. The entire presentation shell and slide sequence are RTL by owner instruction. English names, source, equations, telemetry, scientific sliders and spatial geometry remain independently LTR. Previous is right and Next is left; ArrowLeft advances, ArrowRight returns. Never mirror map or scene coordinates. Use PersianText for plain mixed Persian prose, with explicit double-bracket groups for complete mathematical expressions and punctuation. Markers must not be visible. Check the actual browser computed direction/alignment, glossary input auto direction, inline A* and complete numerical expressions at projection width.
