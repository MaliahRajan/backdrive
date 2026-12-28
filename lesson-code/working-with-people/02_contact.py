# Rough size of a knock: energy of the moving part, spread over a short stopping distance.
# The hand is NOT moving. A hand coming towards the part makes the knock far harder.
# An estimate only. It ignores the motor still pushing, and it gives no safe limit.
def energy(mass, speed):
    return 0.5 * mass * speed ** 2          # joules


def average_force(mass, speed, give):
    return energy(mass, speed) / give       # newtons, if it stops within `give` metres


if __name__ == "__main__":
    print("Hand not moving:")
    print("speed      energy     soft (10 mm)   hard (1 mm)")
    for speed in [0.1, 0.3, 0.6]:
        e = energy(2.0, speed)
        print(f"{speed:.1f} m/s    {e:.3f} J    {average_force(2.0, speed, 0.010):6.0f} N      {average_force(2.0, speed, 0.001):6.0f} N")
    print(f"\narm 0.3 m/s meeting a hand at 1.0 m/s: {energy(2.0, 1.3):.2f} J (still hand: {energy(2.0, 0.3):.3f} J)")
