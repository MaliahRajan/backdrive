# A small PPO from start to finish, on the balancing stick.
import math
import numpy as np

def step(angle, speed, action):
    torque = 0.4 * max(-1.0, min(1.0, action))
    speed += (9.81 / 0.2 * math.sin(angle) + torque / (0.5 * 0.2**2)) * 0.02
    angle += speed * 0.02
    return angle, speed, abs(angle) > 0.5

def look(angle, speed):                       # the observation, scaled to about -1..1
    return np.array([angle / 0.5, speed / 3.0, 1.0])

def features(o):                              # what the critic builds its guess from
    x, y = o[..., 0], o[..., 1]
    return np.stack([np.ones_like(x), x * x, y * y, x * y], -1)

def steps_up(w):
    total = 0
    for angle in (0.05, 0.15, -0.25):
        speed = 0.0
        for _ in range(200):
            angle, speed, fallen = step(angle, speed, float(w @ look(angle, speed)))
            if fallen:
                break
            total += 1
    return total

def collect(rng, w, log_spread, count=1000):
    """Run the policy for `count` steps, in as many episodes as that takes."""
    pieces, seen = [], []
    angle, speed, age = rng.uniform(-0.25, 0.25), 0.0, 0
    for n in range(1, count + 1):
        o = look(angle, speed)
        a = w @ o + math.exp(log_spread) * rng.standard_normal()
        angle, speed, fallen = step(angle, speed, a)
        age += 1
        seen.append((o, a, 0.0 if fallen else 1.0))
        if fallen or age == 200 or n == count:     # fell, timed out or batch full
            pieces.append((seen, fallen, look(angle, speed)))
            seen = []
            angle, speed, age = rng.uniform(-0.25, 0.25), 0.0, 0
    return pieces

def train(seed, passes, clip, rate, rounds=30, gamma=0.99, lam=0.95):
    rng = np.random.default_rng(seed)
    w, log_spread, critic = np.zeros(3), 0.0, np.zeros(4)
    for _ in range(rounds):
        pieces = collect(rng, w, log_spread)
        advantages, targets = [], []
        for seen, fallen, last in pieces:
            values = [float(features(o) @ critic) for o, _, _ in seen]
            values.append(0.0 if fallen else float(features(last) @ critic))   # not a fall: future remains
            running, adv = 0.0, [0.0] * len(seen)
            for i in range(len(seen) - 1, -1, -1):
                surprise = seen[i][2] + gamma * values[i + 1] - values[i]
                running = surprise + gamma * lam * running
                adv[i] = running
            advantages += adv
            targets += [a + v for a, v in zip(adv, values)]
        O = np.array([o for seen, _, _ in pieces for o, _, _ in seen])
        A = np.array([a for seen, _, _ in pieces for _, a, _ in seen])
        critic = np.linalg.lstsq(features(O), np.array(targets), rcond=None)[0]
        adv = np.array(advantages)
        adv = (adv - adv.mean()) / (adv.std() + 1e-8)
        old = -log_spread - 0.5 * ((A - O @ w) / math.exp(log_spread)) ** 2   # log-chance before updating
        for _ in range(passes):
            spread = math.exp(log_spread)
            z = (A - O @ w) / spread
            ratio = np.exp(-log_spread - 0.5 * z * z - old)
            keep = np.ones_like(ratio)
            if clip:
                keep = ~(((adv > 0) & (ratio > 1 + clip)) | ((adv < 0) & (ratio < 1 - clip)))
            push = keep * ratio * adv
            w = w + rate * ((push * z / spread)[:, None] * O).mean(0)
            log_spread = max(log_spread + rate * (push * (z * z - 1)).mean(), math.log(0.1))
    return w

print("passes  clip  rate   steps up (of 600) for seeds 1 to 5")
for passes, clip, rate in [(1, 0.2, 0.1), (10, 0.2, 0.1), (80, 0, 0.5), (80, 0.2, 0.5)]:
    scores = [steps_up(train(seed, passes, clip, rate)) for seed in range(1, 6)]
    print(f"{passes:6}  {clip or 'off':<4}  {rate:4}   {scores}")
