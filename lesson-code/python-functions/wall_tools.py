"""Pieces of the wall robot that other programs can use."""


def must_stop(gap_cm, limit_cm=30):
    return gap_cm <= limit_cm


def drive(gap_cm, step_cm=10):
    """Return every gap the robot passes through."""
    gaps = [gap_cm]
    while not must_stop(gap_cm):
        gap_cm = gap_cm - step_cm
        gaps.append(gap_cm)
    return gaps


if __name__ == "__main__":
    print("self test:", drive(50))
