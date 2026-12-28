# Generalised advantage estimation on a five-step episode that ends in a fall.
GAMMA = 0.99
rewards = [1, 1, 1, 1, 0]
values = [20.0, 18.0, 15.0, 9.0, 3.0]       # the critic's guesses for the five states

def advantages(lam):
    out, running = [0.0] * 5, 0.0
    for t in range(4, -1, -1):
        next_value = values[t + 1] if t < 4 else 0.0     # nothing comes after a fall
        surprise = rewards[t] + GAMMA * next_value - values[t]
        running = surprise + GAMMA * lam * running
        out[t] = running
    return out

for lam in [0.0, 0.95, 1.0]:
    print(f"lambda {lam:4}: " + "  ".join(f"{a:6.2f}" for a in advantages(lam)))
