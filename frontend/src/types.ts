export type Pose = {
  x: number;
  y: number;
  heading: number;
};

export type RangeReading = {
  angle_rad: number;
  distance_m: number;
  hit: boolean;
  valid: boolean;
};

export type Obstacle = {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SimulationSnapshot = {
  sequence: number;
  scenario: "baseline-room" | "moving-room";
  room_layout?: "baseline" | "iranian-home" | "apartment" | "iranian-apartment";
  dynamic_environment: { cart_time_s: number; cart_yields: number; robot_guard_events: number; wait_s?: number; wait_resumes?: number; wait_timeouts?: number; map_replans?: number };
  tick: number;
  simulation_time_s: number;
  running: boolean;
  seed: number;
  active_behaviour: string;
  world: {
    width_m: number;
    height_m: number;
    floor_outline?: [number, number][];
    zones?: {room_id:string;x:number;y:number;width:number;height:number;finish:"wood"|"stone"|"tile";label_x:number;label_y:number}[];
    obstacles: Obstacle[];
    dock: { x: number; y: number; heading: number };
  };
  robot: {
    pose: Pose;
    radius_m: number;
    linear_velocity_mps: number;
    angular_velocity_rps: number;
    battery_percent: number;
  };
  sensors: { range: RangeReading[]; range_config?: {beam_count:number;max_range_m:number;noise_std_m:number} };
  local_supervisor: { enabled: boolean; mode: string; recovery_ticks: number };
  battery_mission: {
    phase: string; reason: string; low_threshold: number; charge_target: number;
    charge_rate: number; return_estimate: number | null; charged_percent: number; charge_cycles: number;
  };
  local_planner: {
    goal: [number, number] | null;
    status: string;
    decision: {
      selected: number | null;
      candidates: {
        linear: number; angular: number; points: [number, number][];
        clearance: number; progress: number; heading: number; speed: number; score: number | null;
        required_clearance?: number; rejection_reasons?: string[];
      }[];
    } | null;
  };
  coverage_mission: {
    enabled: boolean;
    targets_selected: number;
    replans: number;
    reachable_at_plan: number;
    remaining_at_plan: number;
    estimated_swept_cells: [number, number][];
  };
  navigation: {
    goal: [number, number] | null;
    path: [number, number][];
    waypoint_index: number;
    status: string;
    explored: [number, number][];
    frontier: [number, number][];
    cost_m: number | null;
  };
  occupancy: {
    columns: number;
    rows: number;
    resolution_m: number;
    probabilities: number[];
    states: ("unknown" | "free" | "occupied")[];
    counts: Record<"unknown" | "free" | "occupied", number>;
    scan_count: number;
  };
  coverage: {
    resolution_m: number;
    cleaned_cells: [number, number][];
    cleaned_cell_count: number;
    cleanable_cell_count: number;
  };
  metrics: {
    coverage_percent: number;
    distance_travelled_m: number;
    energy_used_percent: number;
    battery_percent: number;
    elapsed_time_s: number;
    blocked_motion_events: number;
  };
  events: { type: string; tick: number; simulation_time_s: number; data: Record<string, unknown> }[];
};

export type SessionCreated = {
  session_id: string;
  snapshot: SimulationSnapshot;
};

export type AlgorithmSource = {
  id: string;
  language: string;
  path: string;
  line_start: number;
  line_end: number;
  code: string;
  explanation: string;
};

export type SimulationCommand = "start" | "resume" | "pause" | "reset" | "single_step" | "navigate" | "navigate_auto" | "baseline" | "coverage" | "dwa" | "moving_room" | "static_room" | "battery_mission" | "integrated_mission";

export type BenchmarkResult = {
  seed: number; duration_s: number; dt_s: number; sample_interval_s: number;
  beam_count: number; noise_std_m: number; initial_battery_percent: number;
  scenario: SimulationSnapshot["scenario"];
  controllers: ["baseline", "integrated_mission"];
  frames: {time_s: number; snapshots: [SimulationSnapshot, SimulationSnapshot]}[];
};

export type PerceptionResult = {
  seed: number; beam_count: number; noise_std_m: number; max_range_m: number;
  snapshot: SimulationSnapshot;
};
