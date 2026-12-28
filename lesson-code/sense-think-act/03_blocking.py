# A slow job inside the loop slows everything in that loop.
READ_AND_STEER = 0.01   # seconds of work
LOOK_AT_CAMERA = 0.50   # seconds of work

one_loop = READ_AND_STEER + LOOK_AT_CAMERA
print(f"one loop doing both: {one_loop:.2f} s, so {1 / one_loop:.1f} readings a second")
print(f"a loop for steering alone, every 0.05 s: {1 / 0.05:.0f} readings a second")
for label, period in [("both together", one_loop), ("split in two", 0.05)]:
    print(f"{label}: at 40 cm/s the robot moves {40 * period:.1f} cm between readings")
