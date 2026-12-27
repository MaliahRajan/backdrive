import math
from importlib import import_module

step = import_module("01_sixstep")


def six_step(rotor):
    """Torque as a share of the best possible, using the Hall table."""
    lead = step.lead(rotor, step.TABLE[step.halls(rotor)])
    return math.sin(math.radians(lead))


def foc(error):
    """The field is aimed 90 degrees ahead; only the angle error (degrees) costs torque."""
    return math.sin(math.radians(90 + error))


if __name__ == "__main__":
    values = [six_step((i + 0.5) / 10) for i in range(3600)]
    mean = sum(values) / len(values)
    print(f"six-step: lowest {min(values):.3f}, highest {max(values):.3f}, average {mean:.3f}")
    print(f"ripple, peak to peak: {(max(values) - min(values)) / mean * 100:.0f}% of average")
    print()
    pole_pairs = 7
    print(f"FOC with a shaft sensor that is off, {pole_pairs} pole pairs:")
    for shaft in [0, 1, 2, 5, 10, 90 / pole_pairs]:
        electrical = shaft * pole_pairs
        print(f"  {shaft:5.2f} deg at the shaft = {electrical:5.1f} electrical: torque {max(0.0, foc(electrical)):.3f}")
