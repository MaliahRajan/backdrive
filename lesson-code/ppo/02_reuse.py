# One batch of tries, reused many times, with and without clipping.
import math

BEST, WIDTH = 1.5, 0.5                       # hidden from the learner: the best action is 1.5

def reward(a):
    return math.exp(-(a - BEST) ** 2 / (2 * WIDTH ** 2))

def true_score(mean, spread):
    """Average reward of a bell-shaped policy, worked out exactly."""
    v = WIDTH ** 2 + spread ** 2
    return WIDTH / math.sqrt(v) * math.exp(-(mean - BEST) ** 2 / (2 * v))

def batch(seed, count=16):
    """Actions tried by the old policy: mean 0, spread 1."""
    state = seed * 7919
    def chance():
        nonlocal state
        state = state * 48271 % 2147483647
        return state / 2147483647
    for _ in range(3):
        chance()
    out = []
    for _ in range(count):
        u, v = chance(), chance()
        out.append(math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * v))
    return out

def update(clip, passes, rate, seed):
    actions = batch(seed)
    rewards = [reward(a) for a in actions]
    mean_r = sum(rewards) / len(rewards)
    sd = math.sqrt(sum((r - mean_r) ** 2 for r in rewards) / len(rewards))
    advantages = [(r - mean_r) / (sd + 1e-8) for r in rewards]
    mean, log_spread = 0.0, 0.0
    for _ in range(passes):
        spread, g_mean, g_spread = math.exp(log_spread), 0.0, 0.0
        for a, adv in zip(actions, advantages):
            z = (a - mean) / spread
            ratio = math.exp(-log_spread - 0.5 * z * z + 0.5 * a * a)
            if clip and ((adv > 0 and ratio > 1 + clip) or (adv < 0 and ratio < 1 - clip)):
                continue                      # clipped: this action no longer pushes
            g_mean += adv * ratio * z / spread
            g_spread += adv * ratio * (z * z - 1)
        mean += rate * g_mean / len(actions)
        log_spread = max(log_spread + rate * g_spread / len(actions), math.log(0.02))
    return mean, math.exp(log_spread)

print(f"old policy: true score {true_score(0, 1):.2f}")
print("passes  clip   true score of the new policy, batches 1 to 5")
for passes in [1, 10, 40, 160]:
    for clip in [0, 0.2]:
        scores = [true_score(*update(clip, passes, 0.3, s)) for s in range(1, 6)]
        print(f"{passes:6}  {clip or 'off':<5}  " + "  ".join(f"{s:.2f}" for s in scores))
