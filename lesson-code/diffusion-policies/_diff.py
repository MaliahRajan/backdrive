"""Diffusion for one action number, worked out exactly from the demonstrations.

The action is how far to the side the hand goes at the post: -1 passes it on the left,
+1 on the right, and anything between -0.5 and 0.5 hits it."""
import numpy as np

T = 100                     # noise levels: 0 is clean, T is (almost) pure noise


def signal_share(t):
    """How much of the clean action is left at noise level t (a cosine schedule)."""
    f = lambda u: np.cos((u / T + 0.008) / 1.008 * np.pi / 2) ** 2
    return max(float(f(t) / f(0)), 1e-4)


def demos(left):
    """Ten demonstrated actions, `left` of them passing on the left."""
    spread = np.linspace(-0.1, 0.1, 10)
    side = np.where(np.arange(10) < left, -1.0, 1.0)
    return (side + spread)[:, None]


def add_noise(clean, noise, t):
    s = signal_share(t)
    return np.sqrt(s) * clean + np.sqrt(1 - s) * noise


def denoise(x, data, t):
    """The best guess of the clean action, given the noisy x (one row per sample).

    Each demonstration is scored by how well it explains x; softmax turns the scores
    into shares, and the guess is the weighted average."""
    s = signal_share(t)
    gap = x[:, None, :] - np.sqrt(s) * data[None, :, :]
    score = -(gap ** 2).sum(-1) / (2 * (1 - s))
    share = np.exp(score - score.max(1, keepdims=True))
    share /= share.sum(1, keepdims=True)
    return share @ data


def sample(noise, data, steps):
    """Start from noise and clean it in `steps` jumps (the DDIM rule, with no new noise).
    Returns every stage, the first being the noise itself."""
    levels = [round(T * (steps - i) / steps) for i in range(steps + 1)]
    x, stages = noise.copy(), [noise.copy()]
    for t, after in zip(levels[:-1], levels[1:]):
        s = signal_share(t)
        clean = denoise(x, data, t)
        guess_noise = (x - np.sqrt(s) * clean) / np.sqrt(1 - s)
        x = add_noise(clean, guess_noise, after) if after > 0 else clean
        stages.append(x.copy())
    return stages


def outcome(a):
    """How many samples pass left, hit the post and pass right."""
    a = np.ravel(a)
    return int((a <= -0.5).sum()), int((np.abs(a) < 0.5).sum()), int((a >= 0.5).sum())
