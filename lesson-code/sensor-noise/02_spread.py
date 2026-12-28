# Mean and standard deviation, worked out step by step, then what averaging buys.
import random
import statistics

random.seed(11)
readings = [round(random.gauss(50.0, 1.0), 1) for _ in range(50)]

mean = sum(readings) / len(readings)
squares = [(r - mean) ** 2 for r in readings]
spread = (sum(squares) / (len(readings) - 1)) ** 0.5
print(f"mean {mean:.3f} cm   standard deviation {spread:.3f} cm")
print(f"the library agrees: {statistics.mean(readings):.3f} and {statistics.stdev(readings):.3f}")

near = sum(1 for r in readings if abs(r - mean) <= spread)
print(f"{near} of {len(readings)} readings are within one standard deviation of the mean")

print()
print("readings averaged   spread of the averages")
random.seed(5)
for n in [1, 4, 16, 64]:
    averages = []
    for _ in range(2000):
        batch = [random.gauss(50.0, 1.0) for _ in range(n)]
        averages.append(sum(batch) / n)
    print(f"{n:17d}   {statistics.stdev(averages):.3f} cm   (1 / square root of n = {1 / n ** 0.5:.3f})")
