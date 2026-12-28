"""The same movement with four different setups."""
from _follow import follow

print("setup                                  miss at end   largest gap")
for name, settings in [
    ("zero not corrected", {}),
    ("zero corrected", {"add": 10}),
    ("corrected, 600 ms late", {"add": 10, "delay_ms": 600}),
    ("corrected, motors 15 degrees a second", {"add": 10, "speed": 15}),
    ("corrected, elbow counted backwards", {"add": 10, "elbow": -1}),
]:
    miss, gap = follow(**settings)
    print(f"{name:38s} {miss:6.1f} cm    {gap:6.1f} cm")
