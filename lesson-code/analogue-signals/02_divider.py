# Reading a battery through two resistors with a 12-bit converter.
VREF, STEPS = 3.3, 4096
TOP, BOTTOM = 100_000, 27_000        # ohms

for battery in (12.6, 11.1, 9.0):
    pin = battery * BOTTOM / (TOP + BOTTOM)
    reading = int(pin / VREF * STEPS)            # the converter gives a whole number
    worked_back = reading * VREF / STEPS * (TOP + BOTTOM) / BOTTOM
    print(f"battery {battery:4.1f} V -> pin {pin:.3f} V -> reading {reading:4} -> {worked_back:.3f} V")
