# The current in each branch of a small robot's wiring, and what the shared part carries.
branches = [
    ("computer", 0.8),
    ("servo 1 stalled", 1.47),
    ("servo 2 stalled", 1.47),
    ("sensors", 0.1),
]
total = 0
for name, amps in branches:
    total = total + amps
    print(f"{name:16} {amps:4.2f} A")
print(f"{'shared feed':16} {total:4.2f} A")
