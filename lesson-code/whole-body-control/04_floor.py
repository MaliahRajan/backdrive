"""What must the floor do? A foot touching at heel and toe, seen from the side."""
G, MASS, MU = 9.81, 5.5, 0.5
HEEL, TOE = -0.07, 0.07        # metres from the ankle
HEIGHT = 0.28                  # of the centre of mass


def forces(x, ax):
    """Floor forces that give the centre of mass at x a forward acceleration ax."""
    up, along = MASS * G, MASS * ax
    cop = x - HEIGHT * ax / G                      # where the push must act
    toe = up * (cop - HEEL) / (TOE - HEEL)         # share of the weight on the toe
    return cop, up - toe, toe, along


for x, ax in [(0.0, 0.0), (0.04, 0.0), (0.0, 1.0), (0.0, 3.0), (0.06, -1.0)]:
    cop, heel, toe, along = forces(x, ax)
    problems = []
    if heel < 0 or toe < 0:
        problems.append("the floor would have to pull")
    if abs(along) > MU * (heel + toe):
        problems.append("the foot slips")
    print(f"x = {100 * x:4.1f} cm, ax = {ax:4.1f}: push acts at {100 * cop:5.1f} cm, "
          f"heel {heel:5.1f} N, toe {toe:5.1f} N, sideways {along:5.1f} N  "
          f"{'; '.join(problems) or 'possible'}")
print(f"largest forward acceleration from x = 0: {G * -HEEL / HEIGHT:.2f} m/s² before the toe lets go")
