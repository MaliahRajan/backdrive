# Lap splice sizes from NASA-STD-8739.4A: overlap 3 to 6 wire diameters,
# sleeving at least 2 diameters over the insulation at each end.
GAP = 1.0   # mm of bare wire left between the overlap and each insulation (our choice)


def splice(conductor, outside):
    short, long = 3 * conductor, 6 * conductor
    tube = short + 2 * GAP + 2 * (2 * outside)
    return short, long, tube


for conductor, outside in [(0.6, 1.4), (1.0, 2.0), (1.5, 2.8)]:
    short, long, tube = splice(conductor, outside)
    print(f"wire {conductor} mm (outside {outside} mm): overlap {short:.1f} to {long:.1f} mm, "
          f"strip {short + GAP:.1f} mm, sleeve at least {tube:.1f} mm")
