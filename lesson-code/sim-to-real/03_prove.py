# A fit is only proved on a motion that played no part in it.
from importlib import import_module
from _rig import ROBOT, SIM, miss, run

best = import_module("02_fit").best
DELAYS = range(0, 101, 5)
SCALES = [s / 100 for s in range(60, 121, 5)]
FRICTIONS = [f / 100 for f in range(0, 13, 2)]

fits = {"not fitted": SIM}
for name in ("quick", "slow"):
    _, d, s, f = best(name, DELAYS, SCALES, FRICTIONS)
    fits[f"fitted on {name}"] = dict(SIM, delay=d, scale=s, friction=f)

print(f"{'simulator':18s} {'quick':>6s} {'slow':>6s} {'new':>6s}")
for label, world in fits.items():
    row = " ".join(f"{miss(run(ROBOT, m), run(world, m)):6.2f}" for m in ("quick", "slow", "new"))
    print(f"{label:18s} {row}")
for label, world in fits.items():
    if label != "not fitted":
        print(f"{label}: delay {world['delay']} ms, scale {world['scale']:.2f}, friction {world['friction']:.2f}")
