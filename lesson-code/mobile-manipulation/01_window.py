"""Which parking distances are safe and within reach, for a given parking error?"""
from _cell import BASE, EDGE, FAR, NEAR

nearest = max(NEAR, BASE + EDGE)
print(f"closest the box can be: {nearest:.2f} m   furthest: {FAR:.2f} m")
for tolerance in (0.02, 0.05, 0.10):
    low, high = nearest + tolerance, FAR - tolerance
    if low <= high:
        print(f"+/-{tolerance * 100:2.0f} cm: aim for {low:.2f} to {high:.2f} m")
    else:
        print(f"+/-{tolerance * 100:2.0f} cm: no distance is safe in every case")
