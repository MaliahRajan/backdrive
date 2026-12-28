"""Where the plastic goes in a 20 x 10 x 120 mm bracket lying flat and bent downwards."""
B, H, L = 20.0, 10.0, 120.0      # mm
LINE = 0.4                       # mm, width of one printed line
FORCE, STRENGTH = 3 * 9.81, 39.95


def bracket(walls, infill, skin):
    """Plastic volume in cm³ and safety factor. Walls are the two sides;
    skin is the thickness of the top and of the bottom, in mm."""
    inside_b, inside_h = B - 2 * walls * LINE, H - 2 * skin
    area = B * H - inside_b * inside_h * (1 - infill)    # infill as thinned solid
    second = (B * H**3 - inside_b * inside_h**3 * (1 - infill)) / 12
    stress = FORCE * L * (H / 2) / second
    return area * L / 1000, STRENGTH / stress


print("walls  infill  top and bottom  plastic    safety factor")
for walls, infill, skin in [(2, 0.2, 0.8), (4, 0.2, 0.8), (2, 0.5, 0.8),
                            (2, 0.2, 1.6), (5, 0.0, 0.8), (2, 0.1, 2.0)]:
    volume, safety = bracket(walls, infill, skin)
    print(f"{walls:5}  {infill:5.0%}  {skin:11.1f} mm  {volume:5.1f} cm³   {safety:6.2f}")
