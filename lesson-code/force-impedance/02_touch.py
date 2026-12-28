"""A 1 kg fingertip on a virtual spring comes down on a table."""
from math import sqrt

MASS = 1.0                  # kg felt at the fingertip
TABLE_K, TABLE_D = 20000, 20   # a made-up table: N/m and N s/m
DT = 0.0001                 # s
LIMIT = 30.0                # the most force the motors give, N


def touch(stiffness, ratio, depth_mm, rise_mm=0, delay_ms=0, speed=0.05):
    """The target goes down at `speed` (m/s) from 30 mm above the expected table top
    to depth_mm below it. The real top is rise_mm higher than expected."""
    damping = 2 * ratio * sqrt(stiffness * MASS)
    waiting = [0.0] * (delay_ms * 10)          # motor force still on its way
    x, v = 0.03, 0.0                           # height (m) and speed (m/s)
    forces = []
    for step in range(20000):                  # 2 seconds
        target = max(0.03 - speed * step * DT, -depth_mm / 1000)
        wanted = stiffness * (target - x) - damping * v
        waiting.append(max(-LIMIT, min(LIMIT, wanted)))
        motor = waiting.pop(0)
        into = rise_mm / 1000 - x              # how far into the table
        table = max(0.0, TABLE_K * into - TABLE_D * v) if into > 0 else 0.0
        v += (motor + table) / MASS * DT
        x += v * DT
        forces.append(table)
    last = forces[-3000:]                      # the final 0.3 s
    return max(forces), sum(last) / len(last), max(last) - min(last)


if __name__ == "__main__":
    print("stiffness ratio delay   peak   final  still moving?")
    for stiffness, ratio, delay in [(400, 1.0, 0), (4000, 1.0, 0), (400, 0.1, 0),
                                    (400, 1.0, 10), (2000, 0.2, 10), (4000, 1.0, 10)]:
        peak, final, swing = touch(stiffness, ratio, 10, delay_ms=delay)
        print(f"{stiffness:6} {ratio:7} {delay:4} ms {peak:6.1f} N {final:6.1f} N  "
              f"{'yes' if swing > 1 else 'no'}")
