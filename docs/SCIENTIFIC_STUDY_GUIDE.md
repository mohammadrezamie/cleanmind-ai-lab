# Scientific study guide

CleanMind AI Lab combines an executable robotic vacuum simulator and its interactive presentation. This is a local educational model with real Python search, mapping, planning and control; it is not a recorded demonstration of a physical appliance. The browser presents the same computed state, exposes measured comparisons and can inspect the actual packaged source. Start with the [complete Python source index](../PYTHON_ALGORITHMS.md), [architecture](ARCHITECTURE.md) and [algorithm catalogue](ALGORITHMS.md).

## Robot intelligence and equations

| Topic | Implemented operation | Source |
| --- | --- | --- |
| Range sensing | Beam angle `2*pi*i/N`; ray–rectangle intersection and bounded seeded noise | [sensors.py](../backend/src/cleanmind/sensors.py), [geometry.py](../backend/src/cleanmind/geometry.py) |
| Occupancy mapping | `L=ln(p/(1-p))`; add -0.7 for free evidence or +1.4 for hit, clamp to [-4,4]; `p=1/(1+exp(-L))` | [mapping.py](../backend/src/cleanmind/mapping.py) |
| Reactive motion | Minimum front range and piecewise turn/drive decision | [simulation.py](../backend/src/cleanmind/simulation.py) |
| Global search | A* `f=g+h`, four-neighbor Manhattan heuristic; Dijkstra `h=0` on the same graph | [planning.py](../backend/src/cleanmind/planning.py), [route_benchmark.py](../backend/src/cleanmind/route_benchmark.py) |
| Coverage | Reachable safe cells minus swept cells; alternating row ordering. Measured coverage = 100 × cleaned / cleanable cells. | [coverage.py](../backend/src/cleanmind/coverage.py), [simulation.py](../backend/src/cleanmind/simulation.py) |
| Local control | Unicycle motion; velocity window with acceleration bounds; eight 0.1 s prediction intervals; braking reserve `v²/(2*0.5)+0.1v+0.03` and score `2P+0.45H+0.2min(C,1)+0.1S` | [motion.py](../backend/src/cleanmind/motion.py), [dwa.py](../backend/src/cleanmind/dwa.py), [hybrid.py](../backend/src/cleanmind/hybrid.py) |
| Energy-aware mission | `dE=dt*(0.012+0.025*abs(v)+0.004*abs(w))`, in percentage points; estimated return reserve, 20% decision threshold, accelerated 10 pp/s charging to 80% | [battery.py](../backend/src/cleanmind/battery.py), [simulation.py](../backend/src/cleanmind/simulation.py) |

The formula coefficients and limits describe this simulator, not universal hardware specifications. The sensor model uses known simulator pose. SLAM, learned networks, physical docking and guaranteed moving-obstacle avoidance are not claimed. See [guided mathematical evidence](algorithms/GUIDED_MATH_EVIDENCE.md) and [tests](../backend/tests/).

## Procedural household rendering

Human and cat poses are deterministic geometric animation driven by the simulator clock; these decorative actors are not sensor obstacles or learned agents. Physical room walls, furniture and the optional moving cart are defined by the Python world. Do not mix visual activity with the physical controller's evidence.

| Visual subsystem | Source and mathematical idea |
| --- | --- |
| Human walking | [groundedGait.ts](../frontend/src/components/scene/groundedGait.ts): support anchors, swing interpolation and two-link geometry |
| Human turning | [turningGait.ts](../frontend/src/components/scene/turningGait.ts): alternating support shoe angles in world coordinates |
| Room itinerary | [roomToRoomActivity.ts](../frontend/src/components/scene/roomToRoomActivity.ts), [kitchenActivity.ts](../frontend/src/components/scene/kitchenActivity.ts): authored waypoints, smooth transitions and rectangle clearance |
| Sit/stand | [seatRise.ts](../frontend/src/components/scene/seatRise.ts): fixed shoe anchors, interpolated hip and reachable knee position, clearance fallback |
| Hand/prop movement | [householdInteraction.ts](../frontend/src/components/scene/householdInteraction.ts): two-link arm reach and book leaf-local transforms, keyboard targets |
| Cat | [petMotion.ts](../frontend/src/components/scene/petMotion.ts), [petGait.ts](../frontend/src/components/scene/petGait.ts): bounded authored route, four-beat support, joint and tail chains |
| Rendered household | [LivingHome.tsx](../frontend/src/components/scene/LivingHome.tsx), [surfaceLayout.ts](../frontend/src/components/scene/surfaceLayout.ts): shared geometry and presentation-only furniture detail |

Smooth interpolation uses `s(u)=3u²-2u³` for clamped progress. For equal links of length a with endpoint distance d, the midpoint perpendicular bend is `sqrt(max(0,a²-d²/4))`; actual arm lengths differ and use the unequal-link construction. A planted foot uses an anchor in the path/world frame rather than merely repeating a local pose. These relations describe geometric animation, not balance, friction, muscle forces or physical grasp. See [household technical details](LIVING_HOME_AMBIENT.md), [family apartment](IRANIAN_APARTMENT.md) and [browser regressions](../frontend/e2e-classroom/).

## Reproduce the experiments

Follow the [run instructions](../README.md) to start the local application. The [Python source index](../PYTHON_ALGORITHMS.md) also explains standalone setup and testing. Compare search methods on identical grid inputs; compare cleaning policies on the same stated seed, duration, sensor configuration and initial battery. Read the actual measured values rather than treating one run as proof of general superiority. Frontend replay uses measured snapshots, not a second decision engine. The detailed study view exposes additional formula/code lessons beyond the compact sequence.

The public repository contains the implementation and educational documentation. Use the linked source files and reproducible experiments to investigate each result.

The compact estimation chapter distinguishes known inputs and estimated outputs for mapping, localization and SLAM. Its probability expressions are conceptual; only known-pose occupancy mapping is executed in the current Python engine. The guided display preserves this distinction explicitly.
