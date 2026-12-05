"""Shared unicycle motion model for execution and prediction."""

import math

from cleanmind.models import Pose


def integrate(pose: Pose, linear: float, angular: float, dt_s: float) -> Pose:
    """Integrate a unicycle-model command over one fixed timestep."""

    new_heading = pose.heading + angular * dt_s
    if abs(angular) < 1e-9:
        new_x = pose.x + linear * math.cos(pose.heading) * dt_s
        new_y = pose.y + linear * math.sin(pose.heading) * dt_s
    else:
        radius = linear / angular
        new_x = pose.x + radius * (math.sin(new_heading) - math.sin(pose.heading))
        new_y = pose.y - radius * (math.cos(new_heading) - math.cos(pose.heading))
    return Pose(new_x, new_y, new_heading % (2.0 * math.pi))

