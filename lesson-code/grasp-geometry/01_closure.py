"""Two fingers on a tapered block: does the line between them lie inside both friction cones?"""
from math import acos, atan, atan2, cos, degrees, hypot, radians, sin, tan


def contact_angles(taper, h_left, h_right):
    """Angle between the joining line and each face's normal. Heights and widths in mm."""
    t = tan(radians(taper))
    x1, x2 = -(20 - h_left * t), 20 - h_right * t          # the faces lean in towards the top
    length = hypot(x2 - x1, h_right - h_left)
    ux, uy = (x2 - x1) / length, (h_right - h_left) / length
    c, s = cos(radians(taper)), sin(radians(taper))
    left = acos(min(1.0, ux * c - uy * s))                 # inward normal (c, -s)
    right = acos(min(1.0, ux * c + uy * s))                # inward normal (-c, -s), line reversed
    return degrees(left), degrees(right)


def closes(taper, h_left, h_right, mu):
    limit = degrees(atan(mu))
    return max(contact_angles(taper, h_left, h_right)) < limit - 1e-9


if __name__ == "__main__":
    print("taper  heights     angles        μ=0.3  μ=0.6")
    for taper, hl, hr in [(0, 0, 0), (0, -10, 10), (0, -20, 20), (10, 0, 0), (20, 0, 0), (30, 0, 0)]:
        a, b = contact_angles(taper, hl, hr)
        words = ["holds" if closes(taper, hl, hr, mu) else "slips" for mu in [0.3, 0.6]]
        print(f"{taper:4d}°  {hl:4d},{hr:4d}  {a:5.1f}°, {b:5.1f}°  {words[0]}  {words[1]}")
