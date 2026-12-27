# The two signals, written as the number AB, in the order a forward turn produces them.
ORDER = [0b00, 0b10, 0b11, 0b01]


def decode(old, new):
    """+1 or -1 for one step, 0 for no change, None if both signals changed."""
    move = (ORDER.index(new) - ORDER.index(old)) % 4
    return {0: 0, 1: 1, 2: None, 3: -1}[move]


def sample(edge_rate, sample_rate, seconds=1):
    """Turn forward at edge_rate edges per second and look sample_rate times a second."""
    old, count, errors = ORDER[0], 0, 0
    for k in range(1, sample_rate * seconds + 1):
        edges_so_far = k * edge_rate // sample_rate
        new = ORDER[edges_so_far % 4]
        step = decode(old, new)
        if step is None:
            errors += 1
        else:
            count += step
        old = new
    return count, errors


if __name__ == "__main__":
    states = [0b00, 0b10, 0b11, 0b01, 0b00, 0b10, 0b11, 0b10, 0b00]
    count = 0
    for old, new in zip(states, states[1:]):
        count += decode(old, new)
        print(f"{old:02b} -> {new:02b}  step {decode(old, new):+d}  count {count}")

    print("\n2 turns per second, 2000 counts per turn: 4000 true counts in one second")
    for rate in [20000, 5000, 3000, 2000, 1600, 1300]:
        count, errors = sample(4000, rate)
        print(f"looked {rate:5d} times: count {count:6d}, impossible jumps {errors}")
