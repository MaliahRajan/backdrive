"""How often does the tree get through, and how good is what it finds?"""
import importlib

from room import segment_clear

tree = importlib.import_module("02_rrt")


def shortcut(route):
    """From each point, jump to the furthest later point that is in straight-line reach."""
    out, i = [route[0]], 0
    while i < len(route) - 1:
        j = len(route) - 1
        while j > i + 1 and not segment_clear(route[i], route[j]):
            j -= 1
        out.append(route[j])
        i = j
    return out


print("tries allowed  routes found in 40 runs")
for tries in (50, 100, 200, 400, 800):
    found = sum(1 for seed in range(1, 41) if tree.rrt(seed, tries=tries)[2])
    print(f"{tries:13}  {found:3}")

print()
raw, short = [], []
for seed in range(1, 41):
    route = tree.rrt(seed, tries=2000)[2]
    if route:
        raw.append(tree.length(route))
        short.append(tree.length(shortcut(route)))
print(f"routes: {len(raw)}")
print(f"as grown       : {min(raw):.0f} to {max(raw):.0f} cm, mean {sum(raw) / len(raw):.0f}")
print(f"after shortcuts: {min(short):.0f} to {max(short):.0f} cm, mean {sum(short) / len(short):.0f}")

print()
print("points tested every    route found  really clear when tested every 1 cm")
for spacing in (5, 30, 60):
    routes = bad = 0
    for seed in range(1, 41):
        route = tree.rrt(seed, step=60, tries=2000, spacing=spacing)[2]
        if route:
            routes += 1
            if all(segment_clear(a, b, 1) for a, b in zip(route, route[1:])):
                bad += 1
    print(f"{spacing:8} cm          {routes:8}     {bad:3}")
