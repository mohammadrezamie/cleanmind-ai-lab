# Local simulation session capacity

The service keeps at most 128 in-memory experiments per process. Only when another experiment needs a slot can Python retire the longest-idle disconnected session, and only after ten minutes without a snapshot or successful command. An active stream is never evicted. Recent experiments, including normal reconnect attempts, are kept.

If all slots are active or recent, creating another session returns HTTP 503 without changing any existing experiment. No document, device setting, or persisted result is removed. The limit and retirement policy do not change simulation measurements, seeds, or algorithms.
