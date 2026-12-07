# Final lab playback cadence


The final lab offers 0.5×, 1× and 2× playback (default and fresh experiment: 1×). The Python adapter changes only the wait between running stream snapshots. It does not alter the 0.1-second simulation step, robot speed limits, sensor model, or metrics; 2× is a pacing target, not a guarantee under heavy rendering. Pause and one-step retain their original semantics. Reset, a different room, or a different algorithm starts a new session at 1×. The pause, reset, invalid-rate and equal-trajectory checks are independent of physical projector rehearsal.
