"""PD plus gravity torque, from hanging to level, watched through V."""
from _sim import run, score

print("  Kp    Kd   period  gravity   rises of V   final miss (deg)")
cases = [(2, 0.2, 0.001, 1.0), (2, 0.0, 0.001, 1.0), (2, -0.1, 0.001, 1.0),
         (2, 0.2, 0.05, 1.0), (2, 0.2, 0.2, 1.0),
         (2, 0.6, 0.1, 1.0), (2, 0.2, 0.001, 0.5)]
for kp, kd, T, share in cases:
    rises, miss = score(run(kp, kd, T, share))
    end = "      ran away" if miss is None else f"{round(float(miss), 1) + 0.0:14.1f}"
    print(f"{kp:4.1f} {kd:5.2f} {1000 * T:6.0f} ms {100 * share:6.0f}% {rises:10d} {end}")
