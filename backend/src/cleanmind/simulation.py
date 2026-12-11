"""Headless deterministic simulation engine.

This first milestone intentionally uses a simple reactive baseline behaviour.
It exists to validate world geometry, sensors, motion, metrics, and deterministic
execution before advanced planning algorithms are added.
"""

from __future__ import annotations

import math
import random
from dataclasses import asdict, replace
from typing import Any

from cleanmind.battery import (
    CHARGE_RATE,
    CHARGE_TARGET,
    LOW_BATTERY,
    battery_decision,
    charging_increment,
    energy_cost,
    estimate_return_energy,
)
from cleanmind.coverage import choose_coverage_target, swept_at_pose
from cleanmind.dwa import dynamic_window, scan_points
from cleanmind.dynamic_world import moving_obstacle, swept_obstacle
from cleanmind.geometry import circle_intersects_rect, point_in_rect, pose_collides
from cleanmind.hybrid import supervise_waypoint
from cleanmind.mapping import OccupancyGrid
from cleanmind.models import Pose, RangeReading, World
from cleanmind.motion import integrate
from cleanmind.navigation import choose_demo_goal, traversable_cells, waypoint_command
from cleanmind.planning import astar
from cleanmind.sensors import RangeSensor
from cleanmind.simulation_config import SimulationConfig, create_baseline_config

DYNAMIC_WAIT_LIMIT_S = 3.0


class SimulationEngine:
    """A fixed-step simulation engine independent of any web framework."""

    def __init__(
        self,
        config: SimulationConfig | None = None,
        seed: int = 7,
    ) -> None:
        self.config = config or create_baseline_config()
        self.seed = seed
        self.reset(seed=seed)

    def reset(self, seed: int | None = None) -> dict[str, Any]:
        """Restore the initial state and reset the seeded random generator."""

        if seed is not None:
            self.seed = seed
        self._rng = random.Random(self.seed)
        self._sensor = RangeSensor(self.config.sensor)
        self._pose = self.config.initial_pose
        self._linear_velocity = 0.0
        self._angular_velocity = 0.0
        self._battery_percent = self.config.initial_battery_percent
        self._elapsed_time_s = 0.0
        self._cart_time = 0.0
        self._cart_yields = 0
        self._dynamic_guard_events = 0
        self._dynamic_wait_s = 0.0
        self._dynamic_wait_streak_s = 0.0
        self._dynamic_wait_resumes = 0
        self._dynamic_wait_timeouts = 0
        self._map_route_replans = 0
        self._distance_travelled_m = 0.0
        self._energy_used_percent = 0.0
        self._blocked_motion_events = 0
        self._tick = 0
        self._running = False
        self._integrated = False
        self._supervisor_mode = "idle"
        self._supervisor_decision = None
        self._supervisor_goal: tuple[float, float] | None = None
        self._recovery_ticks = 0
        self._consecutive_recovery = 0
        self._mission_phase = "idle"
        self._mission_reason = ""
        self._return_estimate: float | None = None
        self._charged_percent = 0.0
        self._charge_cycles = 0
        self._local_goal: tuple[float, float] | None = None
        self._local_decision = None
        self._local_status = "idle"
        self._coverage_mode = False
        self._coverage_choices = 0
        self._coverage_replans = 0
        self._coverage_reachable = 0
        self._coverage_remaining = 0
        self._swept_cells: set[tuple[int, int]] = set()
        self._goal: tuple[int, int] | None = None
        self._route: tuple[tuple[int, int], ...] = ()
        self._route_index = 0
        self._plan_status = "idle"
        self._search = None
        self._events: list[dict[str, Any]] = []
        self._cleanable_cells = self._build_cleanable_cells()
        self._cleaned_cells: set[tuple[int, int]] = set()
        self._mark_cleaned_area()
        self._latest_readings = self._sensor.scan(self._pose, self._current_world(), self._rng)
        self._occupancy = OccupancyGrid(
            self.config.world.width, self.config.world.height, self.config.grid_resolution_m
        )
        self._occupancy.update_scan(self._pose, self._latest_readings)
        self._record_sweep()
        self._add_event("simulation_reset", {"seed": self.seed})
        return self.snapshot()

    def start(self) -> None:
        """Start continuous simulation stepping."""

        self._running = True
        self._add_event("simulation_started", {})

    def pause(self) -> None:
        """Pause continuous simulation stepping."""

        self._running = False
        self._linear_velocity = 0.0
        self._angular_velocity = 0.0
        self._add_event("simulation_paused", {})

    def apply_command(self, command: str, **payload: Any) -> dict[str, Any]:
        """Apply a small set of explicit simulation commands."""

        if command == "start" or command == "resume":
            self.start()
        elif command == "pause":
            self.pause()
        elif command == "reset":
            return self.reset(seed=payload.get("seed", self.seed))
        elif command in ("moving_room", "static_room"):
            self.config = replace(create_baseline_config(self.config.room_layout), sensor=self.config.sensor,
                                  moving_cart=command == "moving_room")
            return self.reset()
        elif command == "navigate":
            self.plan_navigation(payload.get("target"))
        elif command == "navigate_auto":
            self.plan_demo_navigation()
        elif command == "dwa":
            self.plan_local(payload.get("target"))
        elif command in ("battery_mission", "integrated_mission"):
            self.apply_command("baseline")
            self._integrated = command == "integrated_mission"
            self._mission_phase = "cleaning"
            self._mission_reason = ""
            self._return_estimate = None
            self._coverage_mode = True
            if self._battery_percent <= LOW_BATTERY:
                self._begin_return()
            else:
                self._plan_coverage(traversable_cells(self._occupancy, self.config.robot_radius_m))
                self._check_mission_stop()
        elif command == "coverage":
            self._integrated = False
            self._mission_phase = "idle"
            self.pause()
            self._clear_local()
            self._coverage_mode = True
            self._coverage_choices = 0
            self._coverage_replans = 0
            self._plan_coverage(traversable_cells(self._occupancy, self.config.robot_radius_m))
        elif command == "baseline":
            self._integrated = False
            self._supervisor_mode = "idle"
            self._supervisor_decision = None
            self._supervisor_goal = None
            self._recovery_ticks = 0
            self._consecutive_recovery = 0
            self._mission_phase = "idle"
            self.pause()
            self._clear_local()
            self._coverage_mode = False
            self._goal = None
            self._route = ()
            self._route_index = 0
            self._search = None
            self._plan_status = "idle"
        elif command == "single_step":
            self._running = True
            try:
                self.step(payload.get("dt_s", 0.1))
            finally:
                self._running = False
            return self.snapshot()
        else:
            raise ValueError(f"Unsupported simulation command: {command}")
        return self.snapshot()

    def step(self, dt_s: float = 0.1) -> dict[str, Any]:
        """Advance the simulation by one fixed-duration step."""

        if not math.isfinite(dt_s) or dt_s <= 0.0 or dt_s > 0.25:
            raise ValueError("dt_s must be finite and in the interval (0, 0.25]")
        if not self._running:
            return self.snapshot()
        self._events = []
        self._supervisor_mode = "idle"
        self._supervisor_decision = None
        self._supervisor_goal = None
        self._latest_readings = self._sensor.scan(self._pose, self._current_world(), self._rng)
        if self._mission_phase != "idle":
            linear, angular = self._mission_command(dt_s)
            obstacle_ahead = False
        elif self._battery_percent <= 0:
            self.pause()
            return self.snapshot()
        elif self._local_goal is not None:
            linear, angular = self._local_command(dt_s)
            obstacle_ahead = False
        elif (self._goal is None and not self._coverage_mode
              and self._plan_status != "no_reachable_goal"):
            linear, angular, obstacle_ahead = self._baseline_command(self._latest_readings)
        else:
            linear, angular = self._navigation_command(dt_s)
            obstacle_ahead = False
        if obstacle_ahead:
            self._add_event("obstacle_detected", {"minimum_front_range_m": self._front_clearance()})

        previous_pose = self._pose
        candidate = self._integrate(previous_pose, linear, angular, dt_s)
        world = self._advance_cart(dt_s, candidate)
        if pose_collides(
            candidate.x,
            candidate.y,
            self.config.robot_radius_m,
            world,
        ):
            self._blocked_motion_events += 1
            if self.config.moving_cart and not pose_collides(
                candidate.x, candidate.y, self.config.robot_radius_m, self.config.world
            ):
                self._dynamic_guard_events += 1
            self._linear_velocity = 0.0
            self._angular_velocity = min(
                self.config.max_angular_speed_rps,
                max(0.35, abs(angular)),
            )
            self._add_event("motion_blocked", {"reason": "collision_boundary_or_obstacle"})
            if self._mission_phase != "idle":
                self._mission_stop("collision_guard")
            elif self._local_goal is not None:
                self._local_status = "collision_guard"
                self.pause()
            elif self._goal is not None or self._coverage_mode:
                self._stop_navigation("collision_guard")
        else:
            self._pose = candidate
            self._linear_velocity = linear
            self._angular_velocity = angular
            self._distance_travelled_m += math.hypot(
                candidate.x - previous_pose.x,
                candidate.y - previous_pose.y,
            )

        self._elapsed_time_s += dt_s
        cleaning_tick = self._mission_phase in ("idle", "cleaning")
        if self._mission_phase == "charging":
            increment = charging_increment(self._battery_percent, dt_s)
            self._battery_percent += increment
            self._charged_percent += increment
            if self._battery_percent >= CHARGE_TARGET - 1e-9:
                self._charge_cycles += 1
                self._mission_phase = "cleaning"
                self._coverage_mode = True
                self._add_event("charge_complete", {"battery": self._battery_percent})
                self._plan_coverage(traversable_cells(self._occupancy, self.config.robot_radius_m))
                self._check_mission_stop()
        else:
            consumed = min(self._battery_percent, energy_cost(
                dt_s, self._linear_velocity, self._angular_velocity
            ))
            self._energy_used_percent += consumed
            self._battery_percent = max(0.0, self._battery_percent - consumed)
        self._tick += 1
        if cleaning_tick:
            self._mark_cleaned_area()
            self._record_sweep()
        self._latest_readings = self._sensor.scan(self._pose, self._current_world(), self._rng)
        self._occupancy.update_scan(self._pose, self._latest_readings)
        return self.snapshot()

    def _current_world(self) -> World:
        world = self.config.world
        if not self.config.moving_cart:
            return world
        return replace(world, obstacles=world.obstacles + (moving_obstacle(self._cart_time, self.config.room_layout),))

    def _advance_cart(self, dt: float, candidate: Pose) -> World:
        """Advance the cart or yield; return conservative collision-test geometry.

        This explicit simulator-only yield prevents the cart from driving into
        the robot. It is counted independently and is not controller success.
        """
        world = self.config.world
        if not self.config.moving_cart:
            return world
        before = moving_obstacle(self._cart_time, self.config.room_layout)
        after = moving_obstacle(self._cart_time + dt, self.config.room_layout)
        swept = swept_obstacle(before, after)
        radius = self.config.robot_radius_m
        if any(circle_intersects_rect(pose.x, pose.y, radius, swept)
               for pose in (self._pose, candidate)):
            self._cart_yields += 1
            self._add_event("cart_yielded", {"reason": "simulator_overlap_guard"})
            return self._current_world()
        self._cart_time += dt
        return replace(world, obstacles=world.obstacles + (swept,))

    def plan_navigation(self, target: tuple[int, int] | None) -> None:
        """Plan a cardinal route from the inferred map; do not move until Start."""
        if (
            not isinstance(target, (tuple, list))
            or len(target) != 2
            or any(type(value) is not int for value in target)
        ):
            raise ValueError("navigation target must contain two integer cell indices")
        goal = (target[0], target[1])
        if not self._occupancy.inside(goal):
            raise ValueError("navigation target is outside the map")
        self.pause()
        self._integrated = False
        self._mission_phase = "idle"
        self._clear_local()
        self._coverage_mode = False
        self._set_route(goal, traversable_cells(self._occupancy, self.config.robot_radius_m))

    def plan_demo_navigation(self) -> None:
        """Choose an explicitly automatic classroom goal from known safe space."""
        safe = traversable_cells(self._occupancy, self.config.robot_radius_m)
        start = self._occupancy.cell_at(self._pose.x, self._pose.y)
        goal = choose_demo_goal(safe, start, (10, 5))
        if goal is not None:
            self.plan_navigation(goal)
            return
        self.apply_command("baseline")
        self._stop_navigation("no_reachable_goal")

    def _clear_local(self) -> None:
        self._local_goal = None
        self._local_decision = None
        self._local_status = "idle"
        self._dynamic_wait_streak_s = 0.0

    def plan_local(self, target: tuple[int, int] | None) -> None:
        """Select a local goal and preview the first velocity window."""
        if (
            not isinstance(target, (tuple, list)) or len(target) != 2
            or any(type(value) is not int for value in target)
        ):
            raise ValueError("navigation target must contain two integer cell indices")
        if not self._occupancy.inside((target[0], target[1])):
            raise ValueError("navigation target is outside the map")
        self.apply_command("baseline")
        r = self._occupancy.resolution_m
        self._local_goal = ((target[0] + 0.5) * r, (target[1] + 0.5) * r)
        self._local_status = "ready"
        self._local_decision = self._evaluate_local(0.1)

    def _evaluate_local(self, dt: float):
        return dynamic_window(
            self._pose, self._local_goal, (self._linear_velocity, self._angular_velocity),
            scan_points(self._pose, self._latest_readings, self.config.sensor.max_range_m),
            dt, self.config.robot_radius_m,
            (self.config.max_linear_speed_mps, self.config.max_angular_speed_rps),
        )

    def _record_clearance_wait(self, dt: float) -> bool:
        """Count a rejected scan interval; return whether the wait may continue."""
        if self._dynamic_wait_streak_s == 0:
            self._add_event("dynamic_wait_started", {"reason": "no_safe_sample"})
        self._dynamic_wait_streak_s += dt
        self._dynamic_wait_s += dt
        if self._dynamic_wait_streak_s >= DYNAMIC_WAIT_LIMIT_S - 1e-9:
            self._dynamic_wait_timeouts += 1
            self._add_event("dynamic_wait_timeout", {"limit_s": DYNAMIC_WAIT_LIMIT_S})
            return False
        return True

    def _record_clearance_resume(self) -> None:
        if self._dynamic_wait_streak_s > 0:
            self._dynamic_wait_resumes += 1
            self._add_event("dynamic_wait_resumed", {"wait_s": round(self._dynamic_wait_streak_s, 4)})
            self._dynamic_wait_streak_s = 0.0

    def _local_command(self, dt: float) -> tuple[float, float]:
        if self._local_status in ("arrived", "blocked", "collision_guard", "battery_empty",
                                   "dynamic_wait_timeout"):
            self.pause()
            return 0.0, 0.0
        if self._battery_percent <= 0:
            self._local_status = "battery_empty"
            self.pause()
            return 0.0, 0.0
        if math.hypot(self._local_goal[0] - self._pose.x,
                      self._local_goal[1] - self._pose.y) <= 0.12:
            self._local_status = "arrived"
            self.pause()
            return 0.0, 0.0
        self._local_decision = self._evaluate_local(dt)
        if self._local_decision.selected is None:
            if self.config.moving_cart:
                # The controller only knows that no sampled command was safe
                # in the current scan. It does not know the cart's trajectory.
                self._local_status = "waiting_for_clearance"
                if not self._record_clearance_wait(dt):
                    self._local_status = "dynamic_wait_timeout"
                    self.pause()
                return 0.0, 0.0
            self._local_status = "blocked"
            self.pause()
            return 0.0, 0.0
        self._record_clearance_resume()
        self._local_status = "tracking"
        candidate = self._local_decision.candidates[self._local_decision.selected]
        return candidate.linear, candidate.angular

    def _mission_stop(self, reason: str) -> None:
        self._mission_phase = "complete" if reason == "known_region_exhausted" else "blocked"
        self._mission_reason = reason
        self._stop_navigation(reason)

    def _check_mission_stop(self) -> None:
        if self._plan_status != "found":
            self._mission_stop(self._plan_status)

    def _begin_return(self) -> None:
        self._dynamic_wait_streak_s = 0.0
        self._coverage_mode = False
        dock = self.config.world.dock  # Known dock coordinates, not obstacle geometry.
        goal = self._occupancy.cell_at(dock.x, dock.y)
        self._set_route(goal, traversable_cells(self._occupancy, self.config.robot_radius_m))
        self._refresh_return_estimate()
        decision = battery_decision(self._battery_percent, self._return_estimate)
        if decision != "returning":
            self._mission_stop(decision)
            return
        self._mission_phase = "returning"
        self._add_event("return_to_dock", {"estimated_energy": self._return_estimate})

    def _refresh_return_estimate(self) -> None:
        self._return_estimate = (
            estimate_return_energy(
                len(self._route) - 1, self.config.grid_resolution_m,
                self.config.max_linear_speed_mps, self.config.max_angular_speed_rps,
            ) if self._plan_status == "found" else None
        )

    def _mission_command(self, dt: float) -> tuple[float, float]:
        if self._mission_phase in ("complete", "blocked"):
            self.pause()
            return 0.0, 0.0
        if self._mission_phase == "charging":
            return 0.0, 0.0
        if self._battery_percent <= 0:
            self._mission_stop("battery_empty")
            return 0.0, 0.0
        if self._mission_phase == "cleaning" and self._battery_percent <= LOW_BATTERY:
            self._begin_return()
            return 0.0, 0.0
        route_before = self._route
        command = self._navigation_command(dt)
        if self._mission_phase == "returning" and self._route is not route_before:
            self._refresh_return_estimate()
            if self._return_estimate is None or self._battery_percent < self._return_estimate:
                self._mission_stop("dock_unreachable" if self._return_estimate is None
                                   else "insufficient_reserve")
                return 0.0, 0.0
        if self._mission_phase == "returning" and self._plan_status == "arrived":
            dock = self.config.world.dock
            if math.hypot(self._pose.x - dock.x, self._pose.y - dock.y) <= (
                self.config.grid_resolution_m / math.sqrt(2) + 1e-6
            ):
                self._mission_phase = "charging"
                self._running = True
                self._add_event("dock_arrived", {})
            else:
                self._mission_stop("dock_position_mismatch")
        elif self._plan_status != "found":
            self._check_mission_stop()
        return command

    def _set_route(self, goal: tuple[int, int], safe: set[tuple[int, int]]) -> None:
        self._goal = goal
        start = self._occupancy.cell_at(self._pose.x, self._pose.y)
        self._search = astar(safe, start, goal, diagonal=False)
        self._route = self._search.path
        self._route_index = 0
        self._plan_status = self._search.status
        self._add_event("navigation_planned", {"status": self._plan_status})

    def _record_sweep(self) -> None:
        grid = self._occupancy
        self._swept_cells.update(swept_at_pose(
            self._pose, self.config.cleaning_radius_m, grid.resolution_m,
            grid.columns, grid.rows,
        ))

    def _plan_coverage(self, safe: set[tuple[int, int]]) -> None:
        start = self._occupancy.cell_at(self._pose.x, self._pose.y)
        choice = choose_coverage_target(safe, start, self._swept_cells)
        self._coverage_reachable = choice.reachable
        self._coverage_remaining = choice.remaining
        if choice.goal is None:
            self._goal = None
            self._route = ()
            self._route_index = 0
            self._search = None
            status = "known_region_exhausted" if start in safe else "map_unavailable"
            self._stop_navigation(status)
            return
        self._coverage_choices += 1
        self._set_route(choice.goal, safe)
        self._add_event("coverage_target", {"goal": choice.goal, "remaining": choice.remaining})

    def _stop_navigation(self, status: str) -> None:
        self._plan_status = status
        self._running = False
        self._linear_velocity = self._angular_velocity = 0.0
        self._add_event("navigation_stopped", {"status": status})

    def _navigation_command(self, dt: float) -> tuple[float, float]:
        if self._plan_status != "found":
            self._running = False
            return 0.0, 0.0
        if self._battery_percent <= 0:
            self._stop_navigation("battery_empty")
            return 0.0, 0.0
        safe = traversable_cells(self._occupancy, self.config.robot_radius_m)
        current = self._occupancy.cell_at(self._pose.x, self._pose.y)
        if current not in safe or not set(self._route[self._route_index:]) <= safe:
            self._map_route_replans += 1
            # A different route is not proof the previously rejected local
            # window recovered; reset the consecutive wait without a resume.
            self._dynamic_wait_streak_s = 0.0
            if self._coverage_mode:
                self._coverage_replans += 1
                self._plan_coverage(safe)
            elif self._goal is not None:
                self._set_route(self._goal, safe)
                if self._plan_status != "found":
                    self._stop_navigation("map_changed")
            return 0.0, 0.0
        r = self._occupancy.resolution_m
        while self._route_index < len(self._route):
            x, y = self._route[self._route_index]
            waypoint = ((x + 0.5) * r, (y + 0.5) * r)
            if math.hypot(waypoint[0] - self._pose.x, waypoint[1] - self._pose.y) > 1e-6:
                nominal = waypoint_command(
                    self._pose, waypoint, dt,
                    self.config.max_linear_speed_mps, self.config.max_angular_speed_rps,
                )
                if not self._integrated:
                    return nominal
                result = supervise_waypoint(
                    self._pose, waypoint, nominal,
                    (self._linear_velocity, self._angular_velocity),
                    scan_points(self._pose, self._latest_readings, self.config.sensor.max_range_m),
                    safe, r, dt, self.config.robot_radius_m,
                    (self.config.max_linear_speed_mps, self.config.max_angular_speed_rps),
                )
                self._supervisor_mode = result.mode
                self._supervisor_goal = waypoint
                self._supervisor_decision = result.decision
                if result.mode == "blocked":
                    if self.config.moving_cart:
                        # Keep a known route, but never proceed on a rejected
                        # local decision. Do not spend the estimated dock reserve.
                        if (self._mission_phase == "returning"
                                and (self._return_estimate is None
                                     or self._battery_percent - energy_cost(dt, 0, 0)
                                     < self._return_estimate)):
                            self._mission_stop("insufficient_reserve")
                            return 0.0, 0.0
                        self._supervisor_mode = "waiting_for_clearance"
                        if not self._record_clearance_wait(dt):
                            self._supervisor_mode = "dynamic_wait_timeout"
                            self._mission_stop("dynamic_wait_timeout")
                        return 0.0, 0.0
                    self._mission_stop("local_recovery_blocked")
                    return 0.0, 0.0
                self._record_clearance_resume()
                if result.mode == "dwa_recovery":
                    self._consecutive_recovery += 1
                    if self._consecutive_recovery > 40:
                        self._supervisor_mode = "recovery_timeout"
                        self._supervisor_decision = replace(result.decision, selected=None)
                        self._mission_stop("local_recovery_timeout")
                        return 0.0, 0.0
                    self._recovery_ticks += 1
                else:
                    self._consecutive_recovery = 0
                return result.command
            self._route_index += 1
        if self._coverage_mode:
            self._plan_coverage(safe)
        else:
            self._stop_navigation("arrived")
        return 0.0, 0.0

    def _baseline_command(
        self,
        readings: tuple[RangeReading, ...],
    ) -> tuple[float, float, bool]:
        """Choose a simple forward-or-turn command from front/side range readings."""

        front = [
            reading.distance_m
            for reading in readings
            if abs(self._normalise_angle(reading.angle)) <= math.pi / 4.0
        ]
        front_clearance = min(front, default=self.config.sensor.max_range_m)
        if front_clearance < 0.72:
            left = [
                reading.distance_m
                for reading in readings
                if 0.0 < reading.angle < math.pi
            ]
            right = [
                reading.distance_m
                for reading in readings
                if math.pi < reading.angle < 2.0 * math.pi
            ]
            left_clearance = sum(left) / len(left) if left else 0.0
            right_clearance = sum(right) / len(right) if right else 0.0
            direction = 1.0 if left_clearance >= right_clearance else -1.0
            return 0.0, direction * self.config.max_angular_speed_rps * 0.75, True
        return min(0.22, self.config.max_linear_speed_mps), 0.0, False

    def _front_clearance(self) -> float:
        front = [
            reading.distance_m
            for reading in self._latest_readings
            if abs(self._normalise_angle(reading.angle)) <= math.pi / 4.0
        ]
        return min(front, default=self.config.sensor.max_range_m)

    @staticmethod
    def _normalise_angle(angle: float) -> float:
        return (angle + math.pi) % (2.0 * math.pi) - math.pi

    _integrate = staticmethod(integrate)

    def _build_cleanable_cells(self) -> set[tuple[int, int]]:
        resolution = self.config.grid_resolution_m
        columns = math.ceil(self.config.world.width / resolution)
        rows = math.ceil(self.config.world.height / resolution)
        cells: set[tuple[int, int]] = set()
        for row in range(rows):
            for column in range(columns):
                x = (column + 0.5) * resolution
                y = (row + 0.5) * resolution
                if x >= self.config.world.width or y >= self.config.world.height:
                    continue
                if not any(point_in_rect(x, y, obstacle) for obstacle in self.config.world.obstacles):
                    cells.add((column, row))
        return cells

    def _mark_cleaned_area(self) -> None:
        resolution = self.config.grid_resolution_m
        radius = self.config.cleaning_radius_m
        cart = moving_obstacle(self._cart_time, self.config.room_layout) if self.config.moving_cart else None
        for column, row in self._cleanable_cells:
            if (column, row) in self._cleaned_cells:
                continue
            x = (column + 0.5) * resolution
            y = (row + 0.5) * resolution
            if cart is not None and point_in_rect(x, y, cart):
                continue
            if math.hypot(x - self._pose.x, y - self._pose.y) <= radius:
                self._cleaned_cells.add((column, row))

    def _add_event(self, event_type: str, data: dict[str, Any]) -> None:
        self._events.append(
            {
                "type": event_type,
                "tick": self._tick,
                "simulation_time_s": round(self._elapsed_time_s, 4),
                "data": data,
            }
        )
        self._events = self._events[-20:]

    def snapshot(self) -> dict[str, Any]:
        """Return a JSON-serializable snapshot of the current simulation state."""

        world = self._current_world()
        resolution = self.config.grid_resolution_m
        return {
            "scenario": "moving-room" if self.config.moving_cart else "baseline-room",
            "room_layout": self.config.room_layout,
            "dynamic_environment": {
                "cart_time_s": round(self._cart_time, 4),
                "cart_yields": self._cart_yields,
                "robot_guard_events": self._dynamic_guard_events,
                "wait_s": round(self._dynamic_wait_s, 4),
                "wait_resumes": self._dynamic_wait_resumes,
                "wait_timeouts": self._dynamic_wait_timeouts,
                "map_replans": self._map_route_replans,
            },
            "tick": self._tick,
            "simulation_time_s": round(self._elapsed_time_s, 4),
            "running": self._running,
            "seed": self.seed,
            "active_behaviour": (
                "integrated_mission" if self._integrated else
                "battery_mission" if self._mission_phase != "idle" else
                "dwa_local" if self._local_goal is not None else
                "systematic_coverage" if self._coverage_mode else
                "astar_navigation" if self._goal is not None
                or self._plan_status == "no_reachable_goal" else "baseline_reactive_avoidance"
            ),
            "local_supervisor": {
                "enabled": self._integrated,
                "mode": self._supervisor_mode if self._integrated else "idle",
                "recovery_ticks": self._recovery_ticks if self._integrated else 0,
            },
            "battery_mission": {
                "phase": self._mission_phase,
                "reason": self._mission_reason,
                "low_threshold": LOW_BATTERY,
                "charge_target": CHARGE_TARGET,
                "charge_rate": CHARGE_RATE,
                "return_estimate": self._return_estimate,
                "charged_percent": round(self._charged_percent, 4),
                "charge_cycles": self._charge_cycles,
            },
            "local_planner": {
                "goal": self._supervisor_goal if self._integrated else self._local_goal,
                "status": self._supervisor_mode if self._integrated else self._local_status,
                "decision": (
                    asdict(self._supervisor_decision) if self._supervisor_decision else None
                ) if self._integrated else (
                    asdict(self._local_decision) if self._local_decision else None
                ),
            },
            "coverage_mission": {
                "enabled": self._coverage_mode,
                "targets_selected": self._coverage_choices,
                "replans": self._coverage_replans,
                "reachable_at_plan": self._coverage_reachable,
                "remaining_at_plan": self._coverage_remaining,
                "estimated_swept_cells": sorted(self._swept_cells),
            },
            "navigation": {
                "goal": self._goal,
                "path": self._route,
                "waypoint_index": self._route_index,
                "status": self._plan_status,
                "explored": self._search.explored if self._search else (),
                "frontier": self._search.frontier if self._search else (),
                "cost_m": (self._search.cost * resolution
                           if self._search and self._search.cost is not None else None),
            },
            "world": {
                "width_m": world.width,
                "height_m": world.height,
                "floor_outline": world.floor_outline,
                "zones": [asdict(zone) for zone in world.zones],
                "obstacles": [
                    {
                        "id": item.obstacle_id,
                        "label": item.label,
                        "x": item.x,
                        "y": item.y,
                        "width": item.width,
                        "height": item.height,
                    }
                    for item in world.obstacles
                ],
                "dock": {
                    "x": world.dock.x,
                    "y": world.dock.y,
                    "heading": world.dock.heading,
                },
            },
            "robot": {
                "pose": {
                    "x": round(self._pose.x, 6),
                    "y": round(self._pose.y, 6),
                    "heading": round(self._pose.heading, 6),
                },
                "radius_m": self.config.robot_radius_m,
                "linear_velocity_mps": round(self._linear_velocity, 6),
                "angular_velocity_rps": round(self._angular_velocity, 6),
                "battery_percent": round(self._battery_percent, 4),
            },
            "sensors": {
                "range_config": asdict(self.config.sensor),
                "range": [
                    {
                        "angle_rad": round(reading.angle, 6),
                        "distance_m": round(reading.distance_m, 6),
                        "hit": reading.hit,
                        "valid": reading.valid,
                    }
                    for reading in self._latest_readings
                ]
            },
            "occupancy": self._occupancy.snapshot(),
            "coverage": {
                "resolution_m": resolution,
                "cleaned_cells": [list(cell) for cell in sorted(self._cleaned_cells)],
                "cleaned_cell_count": len(self._cleaned_cells),
                "cleanable_cell_count": len(self._cleanable_cells),
            },
            "metrics": {
                "coverage_percent": round(
                    100.0 * len(self._cleaned_cells) / max(1, len(self._cleanable_cells)),
                    3,
                ),
                "distance_travelled_m": round(self._distance_travelled_m, 4),
                "energy_used_percent": round(self._energy_used_percent, 4),
                "battery_percent": round(self._battery_percent, 4),
                "elapsed_time_s": round(self._elapsed_time_s, 4),
                "blocked_motion_events": self._blocked_motion_events,
            },
            "events": list(self._events),
        }
