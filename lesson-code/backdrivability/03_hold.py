# Current needed to keep the level course arm still (0.981 N·m of gravity).
# Friction means a whole range of currents will hold it.
from importlib import import_module

m = import_module("01_resist")
LOAD = 0.981


def band(a, load=LOAD):
    """Lowest and highest motor current that keeps the joint where it is."""
    high = ((load + a["drag"]) / (a["N"] * a["eta"]) + a["friction"]) / a["Kt"]
    low = ((load - a["drag"]) * m.backward(a["eta"]) / a["N"] - a["friction"]) / a["Kt"]
    return max(low, 0.0), high


SMALL_AT_6 = dict(m.SMALL, name="small motor, 6:1", N=6, eta=0.95, drag=0.03)

if __name__ == "__main__":
    for a in (m.WIDE, m.SMALL, SMALL_AT_6):
        low, high = band(a)
        print(f"{a['name']:20s} {low:5.2f} to {high:5.2f} A, "
              f"up to {high ** 2 * a['R']:6.1f} W of heat in the windings")
