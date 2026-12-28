import numpy as np

pixels = np.array([100, 200, 250], dtype=np.uint8)
print("plain addition:", pixels + np.uint8(10))     # wraps past 255 to 0
safe = np.clip(pixels.astype(int) + 10, 0, 255).astype(np.uint8)
print("add, then clip:", safe)

# Exposure multiplies the light, and the sensor cannot report more than 255.
light = np.array([40, 120, 160, 200])
for exposure in (0.5, 1.0, 2.0):
    print(f"exposure {exposure}: {np.clip(light * exposure, 0, 255).astype(int)}")

# Noise: the same grey floor photographed many times.
rng = np.random.default_rng(1)
shots = 100 + rng.normal(0, 8, size=(16, 10000))
for n in (1, 4, 16):
    print(f"average of {n:>2} shots: typical error {shots[:n].mean(axis=0).std():.1f}")
