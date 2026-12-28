"""A smooth chunk of 50 positions, written as a sum of cosine waves (a DCT)."""
import numpy as np

N = 50
t = np.linspace(0, 1, N)
chunk = 20 * (3 * t**2 - 2 * t**3)                  # a gentle move from 0 to 20 cm

# Row f of this table is a cosine wave of frequency f; the rows are at right angles.
waves = np.cos(np.pi / N * (np.arange(N) + 0.5) * np.arange(N)[:, None]) * np.sqrt(2 / N)
waves[0] /= np.sqrt(2)

amounts = waves @ chunk                              # how much of each wave
kept = np.round(amounts)                             # rounded to whole numbers
back = waves.T @ kept

print("first eight amounts:", [int(v) for v in kept[:8]])
print(f"amounts that are not zero: {np.count_nonzero(kept)} of {N}")
print(f"worst error after rebuilding: {np.abs(back - chunk).max():.2f} cm")
step = np.abs(np.diff(np.clip(((chunk + 20) / 40 * 256).astype(int), 0, 255))).max()
print(f"for comparison, 256 bins need {N} tokens, and neighbours differ by at most {step}")
