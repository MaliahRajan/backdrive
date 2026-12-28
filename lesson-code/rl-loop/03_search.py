# Try a change, keep it only if the score is higher.
import math

def episode(ka, kv, lean):
    """Steps survived by the rule: push against ka * angle + kv * speed."""
    angle, speed = lean, 0.0
    for t in range(200):
        s = ka * angle + kv * speed
        torque = -0.4 if s > 0 else 0.4 if s < 0 else 0.0
        speed += (9.81 / 0.2 * math.sin(angle) + torque / (0.5 * 0.2**2)) * 0.02
        angle += speed * 0.02
        if abs(angle) > 0.5:
            return t
    return 200

def score(ka, kv):
    total = 0
    for lean in (0.05, 0.15, -0.25):
        total += episode(ka, kv, lean)
    return total

seed = 2026
def chance():                       # a number from 0 to 1, the same ones every run
    global seed
    seed = seed * 48271 % 2147483647
    return seed / 2147483647

for _ in range(10):                 # discard the first few
    chance()
ka, kv = 0.0, 0.0
best = score(ka, kv)
print(f"try  0: ka {ka:5.2f} kv {kv:5.2f}  score {best} of 600")
for n in range(1, 31):
    new_ka = ka + (2 * chance() - 1)         # nudge each number by up to 1
    new_kv = kv + (2 * chance() - 1)
    s = score(new_ka, new_kv)
    if s > best:
        ka, kv, best = new_ka, new_kv, s
        print(f"try {n:2d}: ka {ka:5.2f} kv {kv:5.2f}  score {best} of 600")
for lean in (0.05, 0.15, -0.25):
    print(f"from {lean:5.2f} rad: {episode(ka, kv, lean)} steps")
