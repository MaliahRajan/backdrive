# One number of state: x_next = x + u, cost per step q*x^2 + r*u^2.
q, r = 1.0, 1.0

def total_cost(gain, x=1.0, steps=200):
    """Add up the cost of using one fixed gain for a long time."""
    total = 0.0
    for _ in range(steps):
        u = -gain * x
        total += q * x * x + r * u * u
        x += u
    return total


if __name__ == "__main__":
    p = 0.0                        # cost still to come when no steps are left
    for steps_left in range(1, 9):
        gain = p / (r + p)         # best u is -gain * x
        p = q + p - p * p / (r + p)
        print(f"{steps_left} steps left: gain {gain:.4f}, cost-to-go {p:.4f} * x^2")
    print("check by trying fixed gains, starting from x = 1:")
    for gain in [0.3, 0.5, 0.618, 0.8, 1.0]:
        print(f"  gain {gain:5.3f}: total cost {total_cost(gain):.4f}")
