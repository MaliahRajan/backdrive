import math

L1, L2 = 20, 15              # link lengths in cm
POST_X, POST_Y, POST_R = 15, 15, 5   # a round post on the table


def hits(t1_deg, t2_deg):
    """Does any point of either link touch the post? Points are tested every 0.5 cm."""
    t1 = math.radians(t1_deg)
    t12 = math.radians(t1_deg + t2_deg)
    elbow_x, elbow_y = L1 * math.cos(t1), L1 * math.sin(t1)
    for x0, y0, angle, length in ((0, 0, t1, L1), (elbow_x, elbow_y, t12, L2)):
        for i in range(2 * length + 1):
            x = x0 + 0.5 * i * math.cos(angle)
            y = y0 + 0.5 * i * math.sin(angle)
            if math.hypot(x - POST_X, y - POST_Y) <= POST_R:
                return True
    return False


print("Each character is one pose. Across: theta1. Up: theta2. '#' hits the post.")
blocked = 0
for t2 in range(165, -181, -15):
    line = ""
    for t1 in range(-180, 180, 15):
        if hits(t1, t2):
            line += "#"
            blocked += 1
        else:
            line += "."
    print(f"{t2:5} {line}")
print("      theta1 from -180 to 165")
print(f"{blocked} of {24 * 24} poses hit the post")
