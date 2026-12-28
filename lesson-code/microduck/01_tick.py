# One 20 ms control tick. The stage times are made-up examples, not measurements.
STAGES = [("read sensors", 3.0), ("build observation", 0.5), ("run policy", 2.0),
          ("safety check", 0.5), ("write targets", 1.5)]
BUDGET = 20.0   # ms, because the loop runs 50 times a second


def tick(policy_ms=2.0):
    used = 0.0
    for name, ms in STAGES:
        used += policy_ms if name == "run policy" else ms
    return used


for policy in [2.0, 12.0, 30.0]:
    used = tick(policy)
    verdict = "in time" if used <= BUDGET else "too late"
    print(f"policy {policy:4.1f} ms: tick {used:4.1f} ms of {BUDGET:.0f}, {verdict}")
