"""How hard two jaws must press so that friction holds the box."""
g = 9.81
mass = 0.2                                    # kg, the small box

print("friction  acceleration  least squeeze per jaw")
for mu in [0.3, 0.6, 0.9]:
    for a in [0, 2, 10]:
        least = mass * (g + a) / (2 * mu)     # two pads share the load
        print(f"   {mu:.1f}      {a:2d} m/s²       {least:5.2f} N")

torque = 0.2                                  # N·m at the finger's hinge
for length in [0.04, 0.05, 0.10]:
    print(f"finger {length * 100:.0f} cm long: {torque / length:.1f} N at the pad")
