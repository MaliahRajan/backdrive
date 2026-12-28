"""Two forces that add to zero still have a torque, and it is the same about every pivot."""
forces = [((0.1, 0.0), (0.0, 5.0)),    # (where it acts, force): 5 N up at x = 0.1 m
          ((-0.1, 0.0), (0.0, -5.0))]  # 5 N down at x = -0.1 m


def total_torque(forces, pivot):
    total = 0.0
    for (x, y), (fx, fy) in forces:
        rx, ry = x - pivot[0], y - pivot[1]
        total += rx * fy - ry * fx
    return total


print("total force:", tuple(sum(f[i] for _, f in forces) for i in range(2)), "N")
for pivot in [(0.0, 0.0), (0.1, 0.0), (-0.5, 0.3), (2.0, -1.0)]:
    print(f"pivot {pivot}: torque {total_torque(forces, pivot):+.2f} N m")
