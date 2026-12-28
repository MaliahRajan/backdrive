"""How far must the torso move sideways before the left foot may lift? Units: kg, cm."""
TORSO, LEG, FOOT = 3.0, 1.0, 0.25
RIGHT = (6.0, 14.0)   # inner and outer edge of the right foot


def com_x(torso_x, box=0.0, reach=0.0):
    """box: mass held, reach: how far to the side of the torso it is held."""
    parts = [(TORSO, torso_x),
             (LEG, (torso_x - 5 - 10) / 2), (LEG, (torso_x + 5 + 10) / 2),
             (FOOT, -10), (FOOT, 10),
             (box, torso_x + reach)]
    return sum(m * x for m, x in parts) / sum(m for m, _ in parts)


for torso_x in [0, 4, 6, 7, 10]:
    x = com_x(torso_x)
    ok = "can lift" if RIGHT[0] <= x <= RIGHT[1] else "would tip"
    print(f"torso {torso_x:4.1f}  centre of mass {x:5.2f}  {ok}")

box = 1.0
x = com_x(10, box, -20)
ok = "can lift" if RIGHT[0] <= x <= RIGHT[1] else "would tip"
print(f"torso 10.0 with a 1 kg box held 20 cm left: centre of mass {x:5.2f}  {ok}")
