"""Will an 8 mm pin go into the hole? Work through the smallest and largest of each."""
PIN = (7.97, 8.00)        # smallest and largest pin, mm
SHRINK = 0.30             # this imaginary printer makes holes this much too small
SCATTER = 0.10            # and each hole may differ by this much either way


def gaps(drawn):
    """Smallest and largest space between hole and pin, in mm across."""
    printed = drawn - SHRINK
    return printed - SCATTER - PIN[1], printed + SCATTER - PIN[0]


print("drawn   smallest gap   largest gap   verdict")
for drawn in [8.0, 8.2, 8.4, 8.5, 8.8]:
    low, high = gaps(drawn)
    if high < 0:
        verdict = "never goes in by hand"
    elif low < 0:
        verdict = "some go in, some do not"
    elif low < 0.05:
        verdict = "goes in, snug at worst"
    elif high > 0.45:
        verdict = "goes in, may rattle"
    else:
        verdict = "slides"
    print(f"{drawn:5.1f}   {low:+9.2f} mm   {high:+8.2f} mm   {verdict}")
