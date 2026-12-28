# How fast an I2C wire climbs back up, and how hard it is to pull it down.
import math

MODULE = 4700                       # pull-up resistor on each sensor module, ohms


def pull_ohms(board, modules):
    total = modules / MODULE        # resistors side by side: add 1/R
    if board:
        total += 1 / board
    return 1 / total


print(" board  modules   pF    R ohm   rise ns   sink mA")
for board, modules, pf in [(0, 1, 100), (0, 1, 200), (0, 3, 200), (1800, 0, 100),
                           (1800, 2, 100), (1800, 3, 100), (1800, 0, 400)]:
    r = pull_ohms(board, modules)
    rise = math.log(0.7 / 0.3) * r * pf * 1e-12 * 1e9
    sink = (3.3 - 0.4) / r * 1000
    print(f"{board:6d} {modules:8d} {pf:4d} {r:8.0f} {rise:9.0f} {sink:9.2f}")
