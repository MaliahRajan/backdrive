# From echo time to distance, and what the temperature of the air does to it.
import math

def speed_of_sound(celsius):
    """Metres each second in air, from OpenStax University Physics."""
    return 331 * math.sqrt(1 + celsius / 273)

def distance_cm(echo_us, celsius):
    """echo_us is the time there and back, in millionths of a second."""
    return speed_of_sound(celsius) * echo_us / 1_000_000 / 2 * 100

echo_us = 5830.0
for celsius in [0, 20, 40]:
    print(f"air {celsius:2d} C: sound {speed_of_sound(celsius):.1f} m/s, "
          f"{echo_us:.0f} us means {distance_cm(echo_us, celsius):.1f} cm")
