# Selected commercial robotic vacuum examples

Accessed 2026-12-05. Selected illustrative products, not a current market ranking or independent product test.

| Example | Supported claim | Source |
|---|---|---|
| First-generation iRobot Roomba | Commercially introduced in 2002; historically important domestic vacuum robot. | [Smithsonian collection](https://americanhistory.si.edu/collections/object/nmah_1448432), [iRobot history](https://about.irobot.com/history) |
| Roborock Q5 Pro | Manufacturer identifies PreciSense LiDAR navigation and map-based routing. | [Official Q5 Pro page](https://global.roborock.com/pages/roborock-q5-pro) |
| Dyson 360 Vis Nav | Manufacturer describes a 360-degree vision SLAM system and piezo dust sensor with suction adjustment. | [Official technology introduction](https://www.dyson.com/discover/innovation/new-machines/dyson-launches-most-powerful-robot-vacuum) |
| ECOVACS DEEBOT X2 OMNI | Manufacturer describes Dual-Laser LiDAR and AIVI 3D 2.0 navigation/obstacle avoidance. | [Official X2 OMNI page](https://www.ecovacs.com/us/campaign/deebot-x2) |

Manufacturer descriptions are attributed, not independently benchmarked. Do not infer use of A*, DWA, or specific proprietary implementations. The generic local procedural model is not a reconstruction of any of these products; no commercial images or videos are bundled. All summaries are local; optional source links need internet only if opened.

## Scientific reference

H. Durrant-Whyte and T. Bailey, "Simultaneous localization and mapping: part I," IEEE Robotics & Automation Magazine, 13(2), June 2006, DOI [10.1109/MRA.2006.1638022](https://doi.org/10.1109/MRA.2006.1638022). The concept slide differentiates mapping with known pose, localization with known map, and joint SLAM. CleanMind receives exact simulator pose; it does not implement a pose estimator or SLAM. The posterior expressions are general conceptual formulations, not claims about the engine's exact probabilistic implementation.

## Historical and future research extension

See [HISTORY_MEDIA_AND_FUTURE_AI.md](HISTORY_MEDIA_AND_FUTURE_AI.md) for source-verified milestones, real-media license candidates and contemporary AI/robotics examples. No candidate file is bundled yet; manufacturer descriptions do not establish use of particular proprietary models.

## Commercial learning-model examples (accessed 2026-12-06)

| Product | Manufacturer-supported learning technology | Source |
|---|---|---|
| Roborock S7 MaxV | ReactiveAI 2.0 combines structured-light 3D sensing with an NPU executing proprietary machine-learning algorithms. | [Roborock · official technology](https://global.roborock.com/pages/roborock-s7-maxv) |
| Samsung Bespoke Jet Bot Combo AI | Camera and deep neural network (DNN) for object recognition. | [Samsung · official launch](https://news.samsung.com/global/samsung-introduces-latest-home-appliance-lineup-featuring-enhanced-connectivity-and-ai-capabilities-at-the-welcome-to-bespoke-ai-global-launch-event) |
| Dreame Aqua10 Ultra Roller | Manufacturer describes NVIDIA Isaac Sim and reinforcement-learning training for dynamic obstacle avoidance; no claim of online learning on the device. | [Dreame · official product](https://global.dreametech.com/products/aqua10-ultra-roller-complete) |
| Roborock Saros Z70 | AI object recognition, SmartPlan adaptation from environmental data and usage history, and OmniGrip arm for supported objects. Model architecture not disclosed. | [Roborock · official launch](https://newsroom.roborock.com/gl/news/roborock-saros-z70-world-s-first-robotic-home-assistant-with-omnigrip-launched-at-ces-2025) |

These are manufacturer claims, not independent benchmarks. The teaching diagrams are conceptual input/learning/use summaries, not reverse-engineered proprietary architectures. No ML/DL/RL model executes in current CleanMind. No external images, libraries, or runtime requests are added. Four additional guided reveals retain the existing four examples and 3.5-minute planned chapter allocation; pacing remains unrehearsed.

Integration checkpoint: original #82 browser run 47615200962 passed 69 tests and failed only the stale English title assertion. Reconciled onto main 42ea645 after #81, retaining the concise future slide and mouse-orbit regression. Fresh exact-head checks required.

## Guided visual teaching transformation

The staged guided deck replaces the first four repetitive generic 3D views with original schematic illustrations: historical milestones (1996 demonstration, 2001 Trilobite launch, 2002 Roomba launch), range-to-map concept, visual perception versus dust sensing, and complementary sensing modalities. Timeline silhouettes are symbolic rather than product likenesses. Maps, rays and waveforms are explanatory illustrations, not measured sensor outputs. No third-party image is bundled or implied. The inspection view retains the generic interactive robot model. Eight slide-local source identifiers refer to projected bibliography entries R6–R19 as applicable; the three learned-model source entries remain explicit. All exact-head tests and rendered review are required before replacement of the qualified baseline.
