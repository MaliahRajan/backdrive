"""A 1 m shelf on two supports: what does each support push with?"""
G = 9.81
A, B = 0.10, 0.70          # where the supports are, in metres from the left end
BEAM, MIDDLE = 2.0, 0.50   # the shelf's mass in kg, and where its weight acts


def supports(load, x):
    """Upward force from support A and from support B, in newtons."""
    # Torques about B: A's force is the only unknown left.
    a = G * (BEAM * (B - MIDDLE) + load * (B - x)) / (B - A)
    a = 0.0 if abs(a) < 1e-9 else a   # rounding dust
    b = G * (BEAM + load) - a         # the up forces must equal the two weights
    return a, b


print(" load    at      A        B")
for load, x in [(0, 0.50), (2, 0.30), (2, 0.90), (2, 1.00), (4, 0.80)]:
    a, b = supports(load, x)
    note = "   tips: A cannot pull down" if a < -1e-9 else ""
    print(f"{load:3.0f} kg {x:.2f} m {a:6.2f} N {b:6.2f} N{note}")
