# Repeat a known number of times.
reading_cm = 100

for number in range(1, 5):
    print(f"reading {number}: {reading_cm} cm")
    reading_cm = reading_cm - 10

print(f"left over after the loop: {reading_cm} cm")
