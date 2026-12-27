TEETH = 50          # teeth on the rotor of a common hybrid stepper

full_step = 360 / (4 * TEETH)
print(f"full step: {full_step} degrees, {360 / full_step:.0f} steps per turn")

# Current direction in coil A and coil B for one cycle of four full steps.
sequence = [("+", "+"), ("-", "+"), ("-", "-"), ("+", "-")]
for step in range(6):
    a, b = sequence[step % 4]
    print(f"step {step}: A {a}  B {b}  shaft at {step * full_step:4.1f} degrees")

for microsteps in [1, 16]:
    pulses = 4 * TEETH * microsteps
    print(f"1/{microsteps} stepping: {pulses} pulses per turn, "
          f"{2 * pulses} pulses per second for 2 turns per second")
