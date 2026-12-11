import type { PerceptionResult, BenchmarkResult, AlgorithmSource, SessionCreated, SimulationCommand, SimulationSnapshot } from "./types";

export async function createSession(seed = 7, initialBattery = 100, movingCart = false, roomLayout: "baseline" | "iranian-home" | "apartment" | "iranian-apartment" = "baseline", startPose?: "battery-lesson"): Promise<SessionCreated> {
  const response = await fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seed, beam_count: 180, initial_battery_percent: initialBattery, moving_cart: movingCart, room_layout: roomLayout, start_pose: startPose })
  });
  if (!response.ok) throw new Error("Could not create a Python simulation session");
  return response.json() as Promise<SessionCreated>;
}

/** Release only the session owned by this view, including on navigation. */
export async function disposeSession(sessionId: string): Promise<void> {
  const response = await fetch("/api/sessions/" + encodeURIComponent(sessionId), {
    method: "DELETE", keepalive: true
  });
  if (!response.ok) throw new Error("Could not release Python simulation session");
}

export async function sendCommand(
  sessionId: string,
  command: SimulationCommand,
  options: { seed?: number; dt_s?: number; target?: [number, number] } = {},
  signal?: AbortSignal
): Promise<SimulationSnapshot> {
  const response = await fetch("/api/sessions/" + sessionId + "/commands", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command, ...options }), signal
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.detail || "Simulation command failed");
  }
  return response.json() as Promise<SimulationSnapshot>;
}

export type PlaybackRate = 0.5 | 1 | 2;
export async function readSessionPlayback(sessionId: string, signal?: AbortSignal): Promise<PlaybackRate> {
  const response = await fetch("/api/sessions/" + encodeURIComponent(sessionId) + "/playback", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Could not verify simulation playback");
  const actual: unknown = (await response.json()).rate;
  if (actual !== 0.5 && actual !== 1 && actual !== 2) throw new Error("Unexpected playback rate");
  return actual;
}
export async function setSessionPlayback(sessionId: string, rate: PlaybackRate, signal?: AbortSignal): Promise<PlaybackRate> {
  const response = await fetch("/api/sessions/" + encodeURIComponent(sessionId) + "/playback", {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rate }), signal
  });
  if (!response.ok) throw new Error("Could not change simulation playback");
  const actual = (await response.json()).rate;
  if (actual !== rate) throw new Error("Python did not confirm the requested playback rate");
  return actual;
}

export async function fetchAlgorithmSource(id = "baseline-reactive-avoidance", signal?:AbortSignal): Promise<AlgorithmSource> {
  const response = await fetch("/api/algorithms/" + encodeURIComponent(id) + "/source", {signal});
  if (!response.ok) throw new Error("Could not load the Python source");
  return response.json() as Promise<AlgorithmSource>;
}

export function connectSessionStream(
  sessionId: string,
  onSnapshot: (snapshot: SimulationSnapshot) => void,
  onError: () => void
): WebSocket {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const socket = new WebSocket(
    protocol + "//" + window.location.host + "/api/sessions/" + sessionId + "/stream"
  );
  socket.onmessage = (event) => {
    onSnapshot(JSON.parse(event.data) as SimulationSnapshot);
  };
  socket.onerror = onError;
  return socket;
}

export async function runBenchmark(options: {duration_s: number; moving_cart: boolean; initial_battery_percent: number}, signal?: AbortSignal): Promise<BenchmarkResult> {
  const response = await fetch("/api/benchmark", {
    method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({seed: 7, ...options}), signal
  });
  if (!response.ok) throw new Error("Python benchmark failed");
  return response.json() as Promise<BenchmarkResult>;
}

export async function fetchPerception(options: {beam_count:number; noise_std_m:number; steps:number}, signal:AbortSignal): Promise<PerceptionResult> {
  const response = await fetch("/api/perception", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({seed:7,...options}), signal
  });
  if(!response.ok) throw new Error("Python perception experiment failed");
  return response.json() as Promise<PerceptionResult>;
}
