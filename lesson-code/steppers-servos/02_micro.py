import math

TEETH = 50          # rotor teeth
HOLD = 1.5          # N·m, holding torque of our example stepper
LOAD = 0.981        # N·m, the course arm held level
AMPS, OHMS = 1.5, 2.0   # peak current and resistance of each example coil

def deflection(load, hold=HOLD):
    """Degrees the shaft gives way under a steady load."""
    return math.degrees(math.asin(load / hold)) / TEETH


if __name__ == "__main__":
    print("eight microsteps across one full step:")
    for k in range(0, 9, 2):
        phase = math.radians(45 + 90 * k / 8)   # electrical angle
        a, b = AMPS * math.cos(phase), AMPS * math.sin(phase)
        heat = (a * a + b * b) * OHMS
        print(f"  microstep {k}: A {a:+.2f} A  B {b:+.2f} A  heat {heat:.1f} W")

    print("torque from moving the target by one microstep:")
    for m in [1, 2, 4, 8, 16, 32]:
        print(f"  1/{m:<2}: {HOLD * math.sin(math.radians(90 / m)):.3f} N·m")
    for load in [0.1, 0.5, LOAD]:
        d = deflection(load)
        print(f"load {load:.3f} N·m: shaft sits {d:.3f} degrees back "
              f"({d / (1.8 / 16):.1f} microsteps of 1/16)")
