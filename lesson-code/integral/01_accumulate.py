ERROR = 0.1          # rad: an arm that stays this far below its target


def add_up(period, seconds=1.0, use_period=True):
    """Run the accumulator once per loop for `seconds` and return the total."""
    total = 0.0
    for _ in range(round(seconds / period)):
        total += ERROR * period if use_period else ERROR
    return total


if __name__ == "__main__":
    total = 0.0
    for tick in range(1, 6):
        total += ERROR * 0.01            # error times the time it lasted
        print(f"tick {tick} at 100 loops a second: total {total:.3f} rad·s")
    for period in [0.001, 0.01]:
        print(f"after 1 s at {period * 1000:2.0f} ms: "
              f"with period {add_up(period):.3f}, without {add_up(period, use_period=False):6.1f}")
