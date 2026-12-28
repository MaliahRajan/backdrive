# How many tests does it take to find one broken part in a chain?
CHAIN = ["battery", "switch", "regulator", "computer", "driver", "motor", "wheel"]


def test(point, broken):
    """Is the signal still good just after part number `point`?"""
    return point < broken


def one_by_one(broken):
    tests = 0
    for point in range(len(CHAIN) - 1):
        tests += 1
        if not test(point, broken):
            break
    return tests


def halving(broken):
    low, high, tests = 0, len(CHAIN) - 1, 0     # the fault is somewhere in low..high
    while low < high:
        middle = (low + high) // 2
        tests += 1
        if test(middle, broken):
            low = middle + 1
        else:
            high = middle
    return tests


if __name__ == "__main__":
    print("broken part   one by one   halving")
    for broken, name in enumerate(CHAIN):
        print(f"{name:11s}   {one_by_one(broken):6d}       {halving(broken):4d}")
