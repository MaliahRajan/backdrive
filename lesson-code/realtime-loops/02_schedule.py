# Three repeating jobs share one processor. Time moves in whole milliseconds.
PERIODS = [10, 20, 100]          # motor, sensor, log: most urgent first
HORIZON = 200                    # how long to watch, in ms


def missed(work, interrupting):
    """How many deadlines each job misses. work: ms needed by each job."""
    jobs = []                    # one entry for every time a job falls due
    for task in range(3):
        for start in range(0, HORIZON, PERIODS[task]):
            jobs.append({"task": task, "start": start, "left": work[task], "end": None})

    current = None
    for now in range(HORIZON):
        if interrupting or current is None or current["left"] == 0:
            current = None
            for job in jobs:     # the list is already in order of urgency
                if job["start"] <= now and job["left"] > 0:
                    current = job
                    break
        if current is not None:
            current["left"] -= 1
            if current["left"] == 0:
                current["end"] = now + 1

    late = [0, 0, 0]
    for job in jobs:
        deadline = job["start"] + PERIODS[job["task"]]
        if job["end"] is None or job["end"] > deadline:
            late[job["task"]] += 1
    return late


if __name__ == "__main__":
    print("work (ms)    asks for   each runs to the end   urgent jobs interrupt")
    for work in [[2, 3, 5], [2, 3, 20], [4, 8, 30]]:
        asked = work[0] * 10 + work[1] * 5 + work[2]
        print(f"{str(work):12} {asked:6}%    {str(missed(work, False)):22} {missed(work, True)}")
