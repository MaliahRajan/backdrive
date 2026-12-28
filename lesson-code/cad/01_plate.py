"""A plate with two holes, described by a few numbers instead of fixed positions."""
MARGIN = 6.0      # mm of plastic wanted beyond each hole
HOLE = 4.0        # mm across


def margins(width, left_x, right_x, hole=HOLE):
    """Plastic left between each hole and the nearer end of the plate, in mm."""
    return left_x - hole / 2, width - right_x - hole / 2


print("width   typed positions       linked positions")
for width in [60, 80, 50, 40]:
    # Typed: the numbers that looked right when the plate was 60 wide.
    typed = margins(width, 8.0, 52.0)
    # Linked: worked out from the width, the hole and the margin.
    linked = margins(width, MARGIN + HOLE / 2, width - MARGIN - HOLE / 2)
    print(f"{width:5}   {typed[0]:5.1f} and {typed[1]:5.1f}       {linked[0]:5.1f} and {linked[1]:5.1f}")

print("a margin below 0 means the hole has broken out of the plate")
