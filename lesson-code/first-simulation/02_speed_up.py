# The robot starts at rest and speeds up. How close do the steps get to the truth?
ACCELERATION = 0.5   # m/s each second
SECONDS = 2.0
TRUTH = 0.5 * ACCELERATION * SECONDS ** 2     # exact distance, from algebra


def simulate(steps, acceleration=ACCELERATION, seconds=SECONDS):
    dt = seconds / steps
    speed = position = 0.0
    for _ in range(steps):
        speed = speed + acceleration * dt     # force changes speed
        position = position + speed * dt      # speed changes position
    return position


if __name__ == "__main__":
    print(f"exact answer {TRUTH:.3f} m")
    print("steps   dt       simulated   error")
    for steps in [4, 20, 100, 400]:
        x = simulate(steps)
        print(f"{steps:5d}   {SECONDS / steps:5.3f} s   {x:.3f} m   {(x - TRUTH) * 100:5.1f} cm")
