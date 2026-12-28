"""Is the point under the centre of mass inside the support polygon? Seen from above, in cm."""
# Outer corners of two feet side by side, listed anticlockwise. x right, y forwards.
both = [(-14, -7), (14, -7), (14, 7), (-14, 7)]
left = [(-14, -7), (-6, -7), (-6, 7), (-14, 7)]


def margin(polygon, point):
    """Distance to the nearest edge line. Negative means outside."""
    smallest = float("inf")
    for i, (ax, ay) in enumerate(polygon):
        bx, by = polygon[(i + 1) % len(polygon)]
        ex, ey = bx - ax, by - ay
        cross = ex * (point[1] - ay) - ey * (point[0] - ax)   # z of edge x (point - a)
        smallest = min(smallest, cross / (ex**2 + ey**2) ** 0.5)
    return smallest


for name, polygon in [("both feet", both), ("left foot", left)]:
    for point in [(0, 0), (-9, 0), (-9, 6), (-16, 0)]:
        m = margin(polygon, point)
        state = "inside " if m >= 0 else "OUTSIDE"
        print(f"{name}: point {str(point):8} {state} margin {m:+5.1f} cm")
