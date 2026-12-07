# Route comparison recovery

The classroom route tournament compares two measured Python searches on one arena. If the local comparison is unavailable, the slide reports that no result was measured and offers an explicit retry of that arena. A retry stays on the current reveal; a failed arena never shows the previous arena's results or a false no-path result.

The offline browser regression interrupts one request per arena, then checks the real local response. The furnished arena should return equal path costs but unequal search expansions. The blocked arena should report no path for both algorithms only after the backend has completed both searches.

An unanswered request stops waiting after eight wall-clock seconds. A timeout does not mean that either search failed to find a path. Retrying requests a fresh measurement of the same arena, with no slide change; late results from an abandoned request cannot replace the retry or a different arena. The classroom regression holds a completed real response beyond the deadline, retries, advances, then releases the old response.
