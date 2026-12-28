"""A virtual spring pressing on a table: how much force, if the height is wrong?"""

TABLE_K = 20000      # N/m, a made-up stiff table
DEPTH = 0.010        # m, how far below the expected table top we aim


def force(stiffness, rise):
    """Arm spring and table act one after the other (in series).
    rise: how much higher the table is than expected, in metres."""
    both = stiffness * TABLE_K / (stiffness + TABLE_K)
    return both * (DEPTH + rise)


print("arm stiffness   table 5 mm low   as expected   5 mm high")
for stiffness in [100, 400, 1000, 4000, 20000]:
    row = [force(stiffness, rise) for rise in (-0.005, 0.0, 0.005)]
    print(f"{stiffness:9} N/m   {row[0]:11.1f} N   {row[1]:8.1f} N   {row[2]:6.1f} N")
