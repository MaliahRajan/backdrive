# A meter set to current is nearly a piece of wire. What flows if it goes across a supply?
# The resistances below are illustrative round numbers, not the figures of any product.
VOLTS = 12.0
FUSE = 0.5          # amps: the rating of the fuse on the meter's mA jack
METER = 1.0         # ohms: shunt and fuse inside the meter on the mA range
LEADS = 0.2         # ohms: the two test leads together


def current(source_ohms, limit=None):
    amps = VOLTS / (source_ohms + METER + LEADS)
    return amps if limit is None else min(amps, limit)


if __name__ == "__main__":
    for name, amps in [("battery pack", current(0.1)),
                       ("bench supply, limit 3 A", current(0.0, 3.0)),
                       ("bench supply, limit 0.1 A", current(0.0, 0.1))]:
        print(f"{name:<26} {amps:6.2f} A  fuse {'blows' if amps > FUSE else 'survives'}")
