"""An arm swings into a wall, with and without a spring between gearbox and arm."""
from math import pi

RADIUS = 0.2                          # m, joint to the point that hits
LINK = 0.02 / RADIUS**2               # kg, the arm felt at that point
MOTOR = 2e-6 * 200**2 / RADIUS**2     # kg, rotor through a 200:1 gearbox
WALL = 20_000.0                       # N/m, a hard surface with a little give
SOAK = 60.0                           # N·s/m, the wall swallows some energy


def peak_force(spring, speed, dt=2e-5, time=0.25):
    """Largest force on the wall, in N. `spring` is in N·m/rad; None means rigid."""
    rigid = spring is None
    k = 0.0 if rigid else spring / RADIUS**2   # the spring at the hitting point, N/m
    arm = LINK + MOTOR if rigid else LINK      # what is bolted to the hitting point
    arm_x = motor_x = 0.0
    arm_v = motor_v = speed
    peak = 0.0
    for _ in range(round(time / dt)):
        in_spring = k * (motor_x - arm_x)
        # A wall can push back but cannot pull.
        on_wall = max(0.0, WALL * arm_x + SOAK * arm_v) if arm_x > 0 else 0.0
        motor_v -= in_spring / MOTOR * dt      # the motor just coasts
        arm_v += (in_spring - on_wall) / arm * dt
        motor_x += motor_v * dt
        arm_x += arm_v * dt
        peak = max(peak, on_wall)
    return peak


print(f"arm {LINK:.1f} kg, motor {MOTOR:.1f} kg, hitting at 0.5 m/s")
print("spring          peak force   own bounce   torque step")
for spring in [None, 500, 100, 20, 5]:
    force = peak_force(spring, 0.5)
    if spring is None:
        print(f"rigid            {force:6.0f} N")
    else:
        bounce = (spring / 0.02) ** 0.5 / (2 * pi)
        step = spring * 2 * pi / 4096
        print(f"{spring:4} N·m/rad   {force:6.0f} N    {bounce:6.1f} Hz   {step:6.3f} N·m")
