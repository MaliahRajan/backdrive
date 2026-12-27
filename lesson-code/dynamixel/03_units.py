"""Turn register numbers into real units, and estimate how long the bus takes."""
TICK_DEG = 360 / 4096
RPM_PER_UNIT = 0.229


def ticks(degrees):
    return round(degrees / TICK_DEG)


def velocity_units(deg_per_s):
    rpm = deg_per_s / 6          # 1 rpm is 6 degrees per second
    return round(rpm / RPM_PER_UNIT)


def transaction_ms(baud, sent, received, return_delay_us=500):
    """Each byte costs 10 bits on the wire: 1 start, 8 data, 1 stop."""
    return (sent + received) * 10 / baud * 1000 + return_delay_us / 1000


if __name__ == "__main__":
    for deg in (0, 90, 180, 270):
        print(f"{deg:>3} degrees = tick {ticks(deg)}")
    units = velocity_units(45)
    print(f"45 deg/s = {units} velocity units = {units * RPM_PER_UNIT * 6:.1f} deg/s")
    print()
    for baud in (57_600, 1_000_000):
        one = transaction_ms(baud, sent=14, received=15)   # read present position
        print(f"{baud:>9} bps: one read {one:.2f} ms, six servos {6 * one:.1f} ms"
              f" = at most {1000 / (6 * one):.0f} loops per second")
