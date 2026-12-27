import math
from importlib import import_module

model = import_module("01_torque")
KP, KD = 5.0, 0.5                      # N·m per rad, N·m per rad/s
DT = 0.0005                            # seconds per physics step


def simulate(mode="full", model_mass=0.5, true_mass=0.5, kp=KP, kd=KD,
             move=1.0, seconds=2.0, period=0.0, lead=0.0, limit=math.inf):
    """Follow the plan. mode: "feedback", "gravity", "full" or "open".
    Returns a list of (time, planned angle, real angle, torque)."""
    inertia = true_mass * model.LENGTH**2
    every = max(1, round(period / DT))
    angle, speed, torque, trace = model.START, 0.0, 0.0, []
    for step in range(round(seconds / DT)):
        t = step * DT
        if step % every == 0:
            goal, goal_speed, _ = model.plan(t, move)
            i, f, g = model.parts(*model.plan(t + lead, move), mass=model_mass)
            ff = {"feedback": 0.0, "gravity": g, "full": i + f + g, "open": i + f + g}[mode]
            fb = 0.0 if mode == "open" else kp * (goal - angle) + kd * (goal_speed - speed)
            torque = max(-limit, min(limit, ff + fb))
        gravity = true_mass * model.G * model.LENGTH * math.cos(angle)
        speed += (torque - model.FRICTION * speed - gravity) / inertia * DT
        angle += speed * DT
        trace.append((t + DT, model.plan(t + DT, move)[0], angle, torque))
    return trace


def errors(trace):
    """Largest and final gap between plan and arm, in degrees."""
    gaps = [math.degrees(abs(goal - real)) for _, goal, real, _ in trace]
    return max(gaps), gaps[-1]


if __name__ == "__main__":
    for name, mode in [("feedback only", "feedback"), ("+ gravity", "gravity"),
                       ("+ whole model", "full")]:
        worst, final = errors(simulate(mode))
        print(f"{name:14s} worst error {worst:6.2f} deg, at the end {final:5.2f} deg")
