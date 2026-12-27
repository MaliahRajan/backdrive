# The checks before power, on a plug, two wires and a board, for one sound harness and three faults.
# Points: 0 plug +, 1 plug -, 2 board +, 3 board -.
WIRE, BOARD, BRIDGE = 0.05, 1000.0, 0.2
FAULTS = ["none", "broken", "bridge", "crossed"]


def harness(fault):
    red_end, black_end = (3, 2) if fault == "crossed" else (2, 3)
    parts = [(1, black_end, WIRE), (2, 3, BOARD)]
    if fault != "broken":
        parts.append((0, red_end, WIRE))
    if fault == "bridge":
        parts.append((2, 3, BRIDGE))
    return parts


def solve(parts, injected):
    """Voltage at each point, given resistors and the current pushed into each point."""
    n = 4
    g = [[1e-9 if r == c else 0.0 for c in range(n)] + [injected[r]] for r in range(n)]
    for a, b, ohms in parts:
        for x, y in [(a, b), (b, a)]:
            g[x][x] += 1 / ohms
            g[x][y] -= 1 / ohms
    for c in range(n):
        for r in range(c + 1, n):
            k = g[r][c] / g[c][c]
            g[r] = [u - k * v for u, v in zip(g[r], g[c])]
    volts = [0.0] * n
    for r in range(n - 1, -1, -1):
        volts[r] = (g[r][n] - sum(g[r][c] * volts[c] for c in range(r + 1, n))) / g[r][r]
    return volts


def ohms(fault, a, b):
    """Resistance between two points with the plug out of the supply."""
    push = [0.0] * 4
    push[a], push[b] = 1.0, -1.0
    v = solve(harness(fault), push)
    return v[a] - v[b]


def powered(fault, limit=0.1, volts=12.0):
    """Board voltage and supply current with the plug in a current-limited supply."""
    source = 0.001
    v = solve(harness(fault) + [(0, 1, source)], [volts / source, -volts / source, 0, 0])
    amps = (volts - (v[0] - v[1])) / source
    if amps > limit:
        v, amps = solve(harness(fault), [limit, -limit, 0, 0]), limit
    return v[2] - v[3], amps


def show(r):
    return "open" if r > 40e6 else f"{r:.1f}"


if __name__ == "__main__":
    print("fault    board  +to+  -to-  +to-  | board V  supply mA")
    for f in FAULTS:
        row = [show(ohms(f, *p)) for p in [(2, 3), (0, 2), (1, 3), (0, 1)]]
        v, i = powered(f)
        v = 0.0 if abs(v) < 0.005 else v
        print(f"{f:<8} {row[0]:>5} {row[1]:>5} {row[2]:>5} {row[3]:>5}  | {v:7.2f}  {i * 1000:6.1f}")
