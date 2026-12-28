def combine(a, sd_a, b, sd_b):
    """Blend two readings of one thing, trusting each by 1 / variance."""
    wa, wb = 1 / sd_a**2, 1 / sd_b**2
    value = (wa * a + wb * b) / (wa + wb)
    sd = (1 / (wa + wb)) ** 0.5
    return value, sd, wa / (wa + wb)


if __name__ == "__main__":
    # A wheel slips: the wheels report a turn that did not happen.
    wheels, gyro = 0.40, 0.00          # turn rate, radians per second
    print("claimed sd of wheels | share for wheels | result")
    for sd_wheels in [0.2, 0.05, 0.02, 0.002]:
        value, sd, share = combine(wheels, sd_wheels, gyro, 0.02)
        print(f"{sd_wheels:20.3f} | {share:16.3f} | {value:.3f} rad/s")
