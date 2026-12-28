"""A made-up picking station: what goes wrong, what is noticed and what is tried next."""


class Random:
    """The same numbers on every computer."""

    def __init__(self, seed):
        self.state = seed * 1000003 % 2147483647
        for _ in range(5):
            self.next()

    def next(self):
        self.state = self.state * 48271 % 2147483647
        return self.state / 2147483647


MISSING = 0.05    # the box is not there at all
BAD_VIEW = 0.20   # the stored box position is wrong: every grasp from it misses
FIX = 0.80        # chance that looking again gives a good position
SLIP = 0.10       # any grasp can let the box slip out on the way up


MOST = 5          # the largest retry limit the model allows


def draw(random):
    """The luck of one job, fixed before any policy is tried, so that every policy
    meets the same boxes and the same slips."""
    present = random.next() >= MISSING
    good_view = random.next() >= BAD_VIEW
    tries = [(random.next() < SLIP, random.next() < FIX) for _ in range(MOST + 1)]
    return present, good_view, tries


def job(luck, check, recovery, limit):
    """One box. check: 'none', 'width' or 'both'. recovery: 'stop', 'same' or 'look'.
    Returns (outcome, grasp attempts); outcome is 'placed', 'help' or 'false done'."""
    present, good_view, tries = luck
    attempts = 0
    while True:
        slipped, looked = tries[attempts]
        attempts += 1
        missed = not (present and good_view)
        placed = not missed and not slipped
        seen = (check != "none" and missed) or (check == "both" and not placed)
        if not seen:
            return ("placed" if placed else "false done"), attempts
        if recovery == "stop" or attempts > limit:
            return "help", attempts
        if recovery == "look":
            good_view = good_view or looked


def shift(check, recovery, limit, jobs=200, seed=1):
    random = Random(seed)
    count = {"placed": 0, "help": 0, "false done": 0, "attempts": 0}
    for _ in range(jobs):
        outcome, attempts = job(draw(random), check, recovery, limit)
        count[outcome] += 1
        count["attempts"] += attempts
    return count
