"""Five readings of the outside of one bearing with a digital caliper (invented numbers)."""
readings = [21.98, 22.01, 21.99, 22.00, 22.14]   # mm

mean = sum(readings) / len(readings)
middle = sorted(readings)[len(readings) // 2]
spread = max(readings) - min(readings)

print(f"mean    {mean:.3f} mm")
print(f"median  {middle:.3f} mm")
print(f"spread  {spread:.2f} mm")

good = [r for r in readings if abs(r - middle) <= 0.05]
print(f"without the odd one: {sum(good) / len(good):.3f} mm from {len(good)} readings")
