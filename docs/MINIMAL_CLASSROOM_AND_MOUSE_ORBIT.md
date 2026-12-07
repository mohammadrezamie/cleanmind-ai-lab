# Minimal classroom copy and presenter camera

Owner feedback: reduce slide text; make mouse orbit and zoom usable; clearly describe machine learning and deep learning. The current Python engine implements classical AI, probabilistic mapping, search and rule-based control. It does not contain a trained model or neural network. The future chapter explicitly labels ML, DL and reinforcement learning as proposed work, not implemented capabilities. Agenda and seven lesson summaries are shortened, with important limitations retained; mathematical explanations and actual source remain available. No new ML runtime is claimed.

The room overview uses a stable camera configuration and stable orbit target across Python snapshots, with drag rotation and wheel zoom. Virtual robot POV remains snapshot-driven. An actual browser regression drags and zooms the apartment canvas, starts Python and checks that camera position stays under presenter control while ticks advance. Existing fit checks remain. Exact-head tests and visual review pending.

Original exact-head browser run 47614909961: 68 tests passed, including mouse orbit; two failed due to the renamed future heading and removed A-star inline token. Restored the short A-star token and verify new future headings, including the three learning methods. Reconciled onto main 01dece7; fresh exact-head checks pending.
