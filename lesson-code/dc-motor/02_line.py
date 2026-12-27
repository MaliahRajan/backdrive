import math

R = 3.0       # ohm, winding resistance of the example motor
KT = 0.01     # N·m per A
KE = 0.01     # V·s per rad (the same number in SI units)


def steady(volts, load):
    """Current (A) and speed (rad/s) once the motor has stopped accelerating."""
    amps = load / KT
    speed = (volts - amps * R) / KE
    return amps, speed


if __name__ == "__main__":
    print("load mN·m  current A  back-EMF V  speed rad/s    rpm  out W  efficiency")
    for load in [0.0, 0.005, 0.01, 0.015, 0.02]:
        amps, speed = steady(6.0, load)
        out = load * speed
        eff = out / (6.0 * amps) if amps else 0.0
        print(f"{load * 1000:9.0f}  {amps:9.2f}  {KE * speed:10.2f}  {speed:11.0f}  "
              f"{speed * 60 / (2 * math.pi):5.0f}  {out:5.2f}  {eff:9.0%}")
