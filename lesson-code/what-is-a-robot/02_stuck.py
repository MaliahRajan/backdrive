# The same program, but the sensor is stuck: it repeats its first reading.
WALL, SPEED, STOP_AT, STEP = 100, 20, 30, 0.5

gap, time = float(WALL), 0.0
reading = gap                      # taken once, then never updated
while gap > 0 and reading > STOP_AT:
    print(f"{time:4.1f}   reads {reading:3.0f} cm   really {gap:3.0f} cm")
    gap = max(0.0, gap - SPEED * STEP)
    time += STEP

print("crashed into the wall" if gap == 0 else "stopped in time")
