"""Train a small network to guess the noise that was added, then use it to sample."""
import numpy as np

from _diff import T, add_noise, demos, outcome, signal_share

rng = np.random.default_rng(0)
data = demos(5)


def features(x, t):
    """The noisy action and the noise level, as numbers a network can use."""
    s = np.array([signal_share(v) for v in np.ravel(t)])[:, None]
    return np.hstack([x, np.sqrt(s), np.sqrt(1 - s), x * np.sqrt(s)])


n_in, hidden = 4, 64
W = [rng.normal(0, 0.5, (n_in, hidden)), rng.normal(0, 0.15, (hidden, hidden)), rng.normal(0, 0.1, (hidden, 1))]
b = [np.zeros(hidden), np.zeros(hidden), np.zeros(1)]


def guess(F):
    h1 = np.tanh(F @ W[0] + b[0])
    h2 = np.tanh(h1 @ W[1] + b[1])
    return h1, h2, h2 @ W[2] + b[2]


for step in range(1, 8001):
    clean = data[rng.integers(0, len(data), 128)]       # 128 demonstrated actions
    t = rng.integers(1, T + 1, 128)                     # a noise level for each
    noise = rng.normal(0, 1, (128, 1))
    s = np.array([signal_share(v) for v in t])[:, None]
    F = features(np.sqrt(s) * clean + np.sqrt(1 - s) * noise, t)
    h1, h2, out = guess(F)
    d3 = 2 * (out - noise) / 128                        # slope of the squared error
    d2 = (d3 @ W[2].T) * (1 - h2 ** 2)
    d1 = (d2 @ W[1].T) * (1 - h1 ** 2)
    for i, (inp, d) in enumerate([(F, d1), (h1, d2), (h2, d3)]):
        W[i] -= 0.05 * inp.T @ d
        b[i] -= 0.05 * d.sum(0)
    if step in (1, 500, 8000):
        print(f"training step {step:5d}: squared error of the noise guess {np.mean((out - noise) ** 2):.3f}")

x = np.random.default_rng(1).normal(0, 1, (20, 1))
for i in range(10):                                     # ten denoising steps
    t, after = T - 10 * i, T - 10 * (i + 1)
    s = signal_share(t)
    noise_guess = guess(features(x, np.full(20, t)))[2]
    clean = np.clip((x - np.sqrt(1 - s) * noise_guess) / np.sqrt(s), -1.5, 1.5)
    noise_guess = (x - np.sqrt(s) * clean) / np.sqrt(1 - s)
    x = add_noise(clean, noise_guess, after) if after else clean
l, p, r = outcome(x)
print(f"20 samples from the trained network: {l} left, {p} post, {r} right")
