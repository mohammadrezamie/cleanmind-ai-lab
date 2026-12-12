# Final guided application lab: delayed command acknowledgement

A final-lab start, pause or single-step button waits at most eight wall-clock seconds for an HTTP acknowledgement. That wait is distinct from simulation time. A timeout does not establish that Python did not execute the command. Keep live Python snapshots visible, indicate that the result may already have taken effect, and allow a deliberate next control action without automatically repeating the command.

The offline browser regression holds an actual single-step reply after Python applies it, checks the streamed tick, verifies that no duplicate step is sent, and confirms a deliberate second step in the same session. A late reply cannot replace the newer measurement. No change to session startup, WebSocket retry policy, playback speed, or physics is implied.
