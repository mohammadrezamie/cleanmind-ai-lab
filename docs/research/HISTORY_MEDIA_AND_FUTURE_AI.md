# Research: vacuum evolution, media and future AI

Historical and commercial evidence, candidate licensed assets and research concepts. Candidate assets are not bundled media; conceptual future features are not implemented capabilities.

## Historical and commercial evidence

Timeline (selected milestones, not an exhaustive chronology):
- 1996: Electrolux archive records a Trilobite presentation on BBC Tomorrow's World; separately a 1997 prototype announcement. Commercial launch in 2001. Distinguish demonstrations and product sales. [1990s timeline](https://www.electroluxgroup.com/en/?p=27596), [1997 announcement](https://www.electroluxgroup.com/en/?p=4359), [2001 design timeline](https://www.electroluxgroup.com/en/design-timeline-12568/), [Stanford AI100 2016](https://ai100.stanford.edu/2016-report/section-ii-ai-domain/homeservice-robots/vacuum-cleaners-annotated).
- 2002: first Roomba; 2015: Roomba 980 visual navigation and app connectivity; 2018: i7+ automatic emptying and learned floor plan. [iRobot history](https://about.irobot.com/history).
- 2021: Roomba j7+ manufacturer-described visual obstacle recognition. [Launch](https://media.irobot.com/2021-09-09-iRobot-Introduces-Roomba-R-j7-Robot-Vacuum-with-Genius-TM-3-0-Home-Intelligence-Clean-the-Way-You-Want%2C-So-You-Can-Human).
- Modern examples already sourced in PRODUCT_RESEARCH.md: LiDAR mapping, visual SLAM, multiple sensors. Add docking, mopping, self-emptying as documented functions of specific products, not universal features.
- 2024: Samsung described natural-language Bixby commands for Bespoke Jet Bot Combo AI Steam. [Samsung newsroom](https://news.samsung.com/global/editorial-the-evolving-era-of-home-appliances-meets-ai-and-software).
- Roborock Saros Z70 manufacturer describes a foldable five-axis arm and customizable object recognition. [Official product page](https://global.roborock.com/pages/roborock-saros-z70). Do not infer use of LLM, VLA or proprietary planner.
- CES 2026: Samsung announced conversational Bixby task control and recognition of some liquids for Jet Bot Steam Ultra. [Samsung announcement](https://news.samsung.com/us/samsung-presents-your-companion-to-ai-living-first-look-ces-2026/). Attribute product claims and distinguish announcements from independently tested shipping behavior.

## Real photography and footage: candidate asset register

Source pages and licensing inspected on 2026-12-05. Candidates only; bytes not yet downloaded, visually reviewed, transcoded, committed, or verified in package.

| Asset and identity | Author / license | Intended use | Source |
|---|---|---|---|
| Electrolux Trilobite 2.0 photo, 2006 (not the 1996 prototype) | Patrik Tschudin, CC BY 2.0 | Historical timeline | https://commons.wikimedia.org/wiki/File:Electrolux_trilobite.jpg |
| Roomba photograph, 2009 | Katantuk, CC BY-SA 3.0 | Early domestic robot example, exact generation not inferred | https://commons.wikimedia.org/wiki/File:Roomba.jpg |
| Roomba operating footage, 2009, original 90 s | Elliott P, CC BY-SA 2.0 | Short historical motion excerpt | https://commons.wikimedia.org/wiki/File:Roomba_video.ogv |
| Robot vacuum cleaner in Japan, 2024, original 15 s | Nesnad, CC BY 4.0 | Real-life operation, exact product only if independently confirmed | https://commons.wikimedia.org/wiki/File:Robot_vacuum_cleaner_-_Japan_-_2024_June_24.webm |

Use modern manufacturer images/footage only with explicit redistribution permission or compatible license; product-page links alone do not authorize bundling. Seek openly licensed exact-model media or use clearly identified generic model/diagram when rights unavailable. No fabricated product footage. Preserve separate third-party media licenses, credit creator, source, license URL and changes, comply with share-alike for adapted media. The project MIT license does not override them. Verify footage contents and remove irrelevant/private audio or scenes lawfully. Target 8–15 s muted clips with local poster, browser-compatible WebM/MP4 where supported, bounded resolution/size and local playback. Start automatically on entry or Next; allow Next to skip; reduced motion uses static poster. No streaming, no external embed, no dependence on internet. Add asset manifest with checksum, exact model/date, provenance, transformations, license and credit; retain source links for optional online reading. Test packed media playback, fallback poster, and no external network requests. Prefer a few meaningful real clips/photos over a gallery.

## Future AI: concept, present examples and limits

Explain three different layers: classical robotics (mapping, search, control); learned perception (vision models, object recognition, semantic maps); foundation models (LLM/VLM high-level intent and reasoning, VLA learned action policies). Neither current CleanMind nor the cited commercial vacuum examples establish that a specific general-purpose foundation model directly controls motors.

Research example: Google DeepMind [Gemini Robotics introduction](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) describes a vision-language-action model and embodied reasoning; [responsible robotics](https://deepmind.google/models/gemini-robotics/responsibly-advancing-ai-and-robotics/) discusses multiple safety layers. Treat as general robotics research, not a feature already integrated into CleanMind or a named vacuum.

Proposed two-stage future chapter:
1. Present commercial evidence of learned recognition, language commands and early manipulation (Samsung Bixby, Roborock arm), using licensed actual media if available. Mark each claim as manufacturer-documented, research prototype, or concept.
2. Animate a clearly labeled conceptual hybrid architecture: Persian natural-language request "Clean the kitchen after dinner, avoid cables and the pet area" -> language/vision reasoning -> structured room/zone/time task -> permission, ambiguity and constraint validation -> existing mapping/A*/coverage/local control and independent safety checks -> measured status or clarification. Explain semantic maps, context-aware cleaning, adaptive scheduling, multi-device collaboration, robotic manipulation, possible on-device models and privacy-preserving operation. Cover hallucination, uncertain recognition, privacy of home maps/camera data, latency, energy, cloud outages, human confirmation and fail-safe stops. No unvalidated model output may directly command motors. Distinguish forecasts from verified commercial capabilities. No mandatory live LLM integration or API keys; if a demo is added, mark a deterministic illustrative command interpretation as conceptual and keep the real Python execution separate.

## Scientific and visual acceptance

Verify product identity, dates, source attribution and redistribution rights. Clearly distinguish illustrative models, commercial claims and implemented behavior; validate actual rendered content, offline operation and scientific accuracy. See [algorithm research](../algorithms/ALGORITHM_TEACHING_EXPANSION.md) and [scientific study guide](../SCIENTIFIC_STUDY_GUIDE.md).
