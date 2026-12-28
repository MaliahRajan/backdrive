# Count one second of pulses, two ways. All times are whole microseconds.
SECOND = 1_000_000


def rising_edges(rate):
    """The times at which the signal goes from low to high."""
    period = round(SECOND / rate)
    return list(range((period + 1) // 2, SECOND, period))


def polled(rate, loop_ms):
    """Look once every loop_ms and count each low-to-high change."""
    period = round(SECOND / rate)
    was, count = False, 0
    for now in range(0, SECOND, loop_ms * 1000):
        is_high = 2 * (now % period) >= period
        if is_high and not was:
            count += 1
        was = is_high
    return count


def interrupted(rate, isr_us):
    """A handler runs on every edge. One further edge can wait while it runs."""
    free, waiting, count = 0, False, 0
    for edge in rising_edges(rate):
        if waiting and free <= edge:
            waiting, count, free = False, count + 1, free + isr_us
        if free <= edge:
            count, free = count + 1, edge + isr_us
        else:
            waiting = True
    return count + waiting


if __name__ == "__main__":
    print("pulses/s   sent   polled every 10 ms   interrupt, 10 us   interrupt, 1500 us")
    for rate in [20, 90, 100, 500, 2000]:
        print(f"{rate:8} {len(rising_edges(rate)):6} {polled(rate, 10):12} {interrupted(rate, 10):20} {interrupted(rate, 1500):18}")
