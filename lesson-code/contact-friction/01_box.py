"""A 2 kg box on a table, pushed harder and harder."""
MASS = 2.0
MU_STATIC, MU_KINETIC = 0.5, 0.3   # example values, not measured
N = MASS * 9.81                    # normal force on a level table


def friction(push):
    """For a box that starts at rest: (friction force, acceleration)."""
    if push <= MU_STATIC * N:
        return push, 0.0           # static friction matches the push
    f = MU_KINETIC * N             # sliding: a fixed, smaller force
    return f, (push - f) / MASS


print(f"normal force {N:.2f} N, grip limit {MU_STATIC * N:.2f} N")
for push in [0, 3, 6, 9, 9.8, 10, 12]:
    f, a = friction(push)
    print(f"push {push:4.1f} N  friction {f:5.2f} N  acceleration {a:.2f} m/s^2")
