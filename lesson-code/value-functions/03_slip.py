# Now the floor is slippery: with probability p the robot moves the other way.
GAMMA = 0.9
END = {0: 1.0, 6: 10.0}

def solve(p):
    value = [0.0] * 7
    def outcome(there):
        return END[there] if there in END else GAMMA * value[there]
    for _ in range(500):
        for s in range(1, 6):
            left = (1 - p) * outcome(s - 1) + p * outcome(s + 1)
            right = (1 - p) * outcome(s + 1) + p * outcome(s - 1)
            value[s] = max(left, right)
    return value

for p in (0.0, 0.1, 0.3):
    v = solve(p)
    print(f"slip {p:.1f}: values", end="")
    for place in range(1, 6):
        print(f" {v[place]:5.2f}", end="")
    print()
