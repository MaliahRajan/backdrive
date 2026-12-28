CORRIDOR = 10.0                  # length of the looped corridor, m
DOORS = [1.0, 2.5, 6.0]          # centres of the doors, m
HALF = 0.25                      # half the width of a door, m


def at_door(x):
    return any(abs(x - d) <= HALF for d in DOORS)


def likelihood(x, says_door):
    """How probable is this reading if the robot were at x?"""
    p_door = 0.9 if at_door(x) else 0.1
    return p_door if says_door else 1 - p_door


def resample(particles, weights, offset):
    """Draw as many particles as before, each in proportion to its weight.
    offset is a number from 0 to 1; one random draw of it serves them all."""
    total = sum(weights)
    step = total / len(particles)
    chosen, running, i = [], weights[0], 0
    for k in range(len(particles)):
        mark = (k + offset) * step
        while running < mark:
            i += 1
            running += weights[i]
        chosen.append(particles[i])
    return chosen


if __name__ == "__main__":
    particles = [0.4, 1.1, 2.4, 3.3, 4.8, 5.9, 7.7, 9.2]
    weights = [likelihood(x, True) for x in particles]     # the sensor says "door"
    total = sum(weights)
    print("particle  at door  weight")
    for x, w in zip(particles, weights):
        print(f"{x:8.1f}  {str(at_door(x)):7s}  {w / total:.3f}")
    print("after resampling:", resample(particles, weights, 0.5))
