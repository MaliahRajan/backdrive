import math

# Current goes in through one phase and out through another. The third is left off.
# The value is the direction of the magnetic field the coils then make, in electrical degrees.
FIELD = {"A+ B-": -30, "A+ C-": 30, "B+ C-": 90, "B+ A-": 150, "C+ A-": 210, "C+ B-": 270}


def halls(angle):
    """Three on/off sensors, 120 electrical degrees apart. angle is the rotor, in degrees."""
    return "".join("1" if math.cos(math.radians(angle - at)) > 0 else "0" for at in (0, 120, 240))


# The whole commutation "program": a lookup from sensor code to switch state.
TABLE = {"100": "B+ C-", "110": "B+ A-", "010": "C+ A-", "011": "C+ B-", "001": "A+ B-", "101": "A+ C-"}


def lead(rotor, state):
    """How far the field is ahead of the rotor, from -180 to 180 degrees."""
    return (FIELD[state] - rotor + 180) % 360 - 180


if __name__ == "__main__":
    print("rotor  halls  switches  field  lead")
    for rotor in range(0, 360, 60):
        code = halls(rotor)
        state = TABLE[code]
        print(f"{rotor:5d}  {code:>5}  {state:>8}  {FIELD[state] % 360:5d}  {lead(rotor, state):4.0f}")
