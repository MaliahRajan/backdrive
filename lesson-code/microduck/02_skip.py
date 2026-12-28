# When a tick overruns, one choice is to drop the missed slots and keep the original timetable.
PERIOD = 20   # ms


def run(durations):
    now, slot, missed = 0, 0, 0
    for work in durations:
        start = max(now, slot)
        now = start + work
        slot += PERIOD
        while slot < now:        # this start time has already gone
            slot += PERIOD
            missed += 1
        print(f"started {start:3d} ms, took {work:2d} ms, next slot {slot:3d} ms, missed so far {missed}")


run([8, 8, 45, 8, 8])
