# Final lab simulation fullscreen

The final lab's simulation-specific fullscreen control is in the simulation frame. The same control shows a clear close action when active. The global presentation fullscreen button remains distinct and does not change modes when a simulation focus view closes.

The simulation focus layer changes the size and surrounding chrome, not the underlying Python session or selected camera mode. Viewport-only resizing preserves an orbit or zoom chosen by the user. Untouched cameras still fit automatically, and a new scene starts with its normal fit. Escape or the in-frame exit restores the slide. If the browser denies native fullscreen, the in-deck view remains available. The final lab uses the same fullscreen ownership rules as other chapters and does not add a second fullscreen state.

The guided application browser test covers the in-frame control, its exit and Escape, one live session and the same camera canvas. Native ownership and other chapters remain covered by the existing guided presentation tests. physical-device verification is separate.
