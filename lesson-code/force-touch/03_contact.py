# Noticing a touch in a noisy force signal. 100 readings each second.
def noise(seed, count):
    """Repeatable noise, roughly bell shaped, with a standard deviation near 1."""
    values = []
    for _ in range(count):
        total = 0.0
        for _ in range(12):                      # twelve even random numbers added
            seed = seed * 48271 % 2147483647
            total += seed / 2147483647
        values.append(total - 6)
    return values

def signal():
    force = []
    for i, n in enumerate(noise(7, 200)):
        touch = min(max((i - 100) / 10, 0), 1) * 2.0    # the finger arrives at 1.00 s
        knock = 0.9 if i in (30, 65) else 0.0          # two jolts from the motors
        force.append(touch + knock + 0.15 * n)
    return force

def detect(force, threshold, window):
    """Index of the first reading where the average of the last `window` passes it."""
    for i in range(len(force)):
        recent = force[max(0, i - window + 1):i + 1]
        if sum(recent) / len(recent) > threshold:
            return i
    return None

def verdict(i):
    if i is None:
        return "missed the touch"
    if i <= 100:
        return f"false alarm at {i / 100:.2f} s"
    return f"noticed after {(i - 100) * 10} ms"

force = signal()
print("threshold   readings averaged   result")
for threshold, window in [(0.5, 1), (1.2, 1), (0.6, 5), (1.2, 25), (2.5, 1)]:
    print(f"{threshold:6.1f} N   {window:10d}          {verdict(detect(force, threshold, window))}")
