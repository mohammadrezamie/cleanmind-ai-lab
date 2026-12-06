# Coverage verification contract

The systematic coverage scheduler selects a target in the four-connected component of known safe cells. It does not guarantee complete physical coverage, and a disconnected or unknown region is not considered exhausted merely because the current reachable component has no remaining targets.

The independent regression enumerates every 3×3 safe mask (512), all nine start cells and four swept sets, giving 18,432 scheduler checks. A fixed-point connectivity oracle verifies component size, remaining count, serpentine order, missing endpoints and input immutability. A second geometric oracle checks footprint-centre coverage at grid edges for 1,080 combinations of shape, resolution, pose and radius. These are deterministic finite-domain cases, not a proof over all maps or physical hardware. Existing mission tests remain the end-to-end coverage evidence. No production runtime changes. Exact-head test results pending.
