import math
from importlib import import_module

model, track = import_module("01_torque"), import_module("02_track")


def peak(move):
    """Largest torque the plan asks for, over the whole move."""
    return max(sum(model.parts(*model.plan(k * move / 2000, move))) for k in range(2001))


if __name__ == "__main__":
    print("loop period   plan read now   plan read half a period ahead")
    for period in [0.001, 0.01, 0.02, 0.04]:
        now, _ = track.errors(track.simulate(period=period))
        ahead, _ = track.errors(track.simulate(period=period, lead=period / 2))
        print(f"{period * 1000:8.0f} ms {now:11.2f} deg {ahead:17.2f} deg")

    print("\nmove time   peak planned torque")
    for move in [2.0, 1.0, 0.6, 0.4]:
        print(f"{move:7.1f} s {peak(move):15.2f} N·m")

    print("\nmotor limited to 1.2 N·m")
    for move in [1.0, 0.4]:
        worst, _ = track.errors(track.simulate(move=move, limit=1.2))
        print(f"{move:.1f} s move: worst error {worst:.2f} deg")
