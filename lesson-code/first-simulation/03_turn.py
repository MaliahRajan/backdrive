# Two wheels: drive for 2 s and see where the robot ends up.
import math

WIDTH = 0.2   # metres between the wheels


def drive(left, right, seconds=2.0, dt=0.01):
    x = y = heading = 0.0
    path = [(x, y)]
    for _ in range(round(seconds / dt)):
        forward = (left + right) / 2           # m/s
        turn = (right - left) / WIDTH          # radians each second
        heading += turn * dt
        x += forward * math.cos(heading) * dt
        y += forward * math.sin(heading) * dt
        path.append((x, y))
    return x, y, math.degrees(heading), path


if __name__ == "__main__":
    print("left  right    ends at x, y        facing")
    for left, right in [(0.3, 0.3), (0.2, 0.3), (-0.1, 0.1)]:
        x, y, heading, _ = drive(left, right)
        print(f"{left:4.1f}  {right:4.1f}    {x:5.2f} m, {y:5.2f} m    {heading:5.1f} degrees")
