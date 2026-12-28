# Turning a load cell's raw counts into newtons.
empty = [8421, 8418, 8425, 8419, 8422]              # counts with nothing on it
with_mass = [50512, 50498, 50505, 50509, 50501]     # counts with 0.500 kg on it
unknown = [33661, 33668, 33659, 33665, 33662]       # counts with something else

def mean(values):
    return sum(values) / len(values)

tare = mean(empty)
force = 0.500 * 9.81                                # N: the weight we know
scale = force / (mean(with_mass) - tare)            # N for each count

weight = (mean(unknown) - tare) * scale
print(f"tare   {tare:.1f} counts")
print(f"scale  {scale * 1000:.4f} mN per count")
print(f"unknown: {weight:.3f} N, which is {weight / 9.81 * 1000:.0f} g")
