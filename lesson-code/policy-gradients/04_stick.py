# Policy gradient on the balancing stick of the reinforcement learning loop, with torques of any size.
import math
import numpy as np

def step(angle, speed, action):
    torque = 0.4 * max(-1.0, min(1.0, action))
    speed += (9.81 / 0.2 * math.sin(angle) + torque / (0.5 * 0.2**2)) * 0.02
    angle += speed * 0.02
    return angle, speed, abs(angle) > 0.5

def look(angle, speed):                       # the observation, scaled to about -1..1
    return np.array([angle / 0.5, speed / 3.0, 1.0])

def steps_up(w):
    """Without any randomness: steps survived from three leans, 600 at most."""
    total = 0
    for angle in (0.05, 0.15, -0.25):
        speed = 0.0
        for _ in range(200):
            angle, speed, fallen = step(angle, speed, float(w @ look(angle, speed)))
            if fallen:
                break
            total += 1
    return total

def train(seed, rate, baseline, rounds=60, episodes=20, spread=0.5):
    rng = np.random.default_rng(seed)
    w = np.zeros(3)
    for _ in range(rounds):
        seen, noises, returns = [], [], []
        for _ in range(episodes):
            angle, speed, rewards = rng.uniform(-0.25, 0.25), 0.0, []
            for _ in range(200):
                o = look(angle, speed)
                noise = rng.standard_normal()
                angle, speed, fallen = step(angle, speed, float(w @ o) + spread * noise)
                seen.append(o)
                noises.append(noise / spread)         # slope of the log-chance for the mean
                rewards.append(0.0 if fallen else 1.0)
                if fallen:
                    break
            total = 0.0
            back = []
            for r in reversed(rewards):               # return from each step to the end
                total = r + 0.99 * total
                back.append(total)
            returns += reversed(back)
        G = np.array(returns)
        score = (G - (G.mean() if baseline else 0.0)) / (G.std() + 1e-8)
        w += rate * (score * np.array(noises)) @ np.array(seen) / len(G)
    return w

print("rate  baseline  steps up (of 600) for seeds 1 to 5")
for rate, baseline in [(0.3, True), (1, True), (3, True), (3, False)]:
    scores = [steps_up(train(seed, rate, baseline)) for seed in range(1, 6)]
    print(f"{rate:4}  {'yes' if baseline else 'no ':8}  {scores}")
