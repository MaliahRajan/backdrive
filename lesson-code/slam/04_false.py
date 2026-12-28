from _slam import FALSE_CLOSURE, TRUE_CLOSURES, end_error, map_error, optimise, plausible

everything = TRUE_CLOSURES + [FALSE_CLOSURE]
for weight in (1, 10, 100):
    poses = optimise(everything, weight)
    print(f"false closure accepted, weight {weight:3d}: map error {map_error(poses):5.1f} cm")
kept = [c for c in everything if plausible(c)]
print("kept after checking:", kept)
print(f"map error {map_error(optimise(kept)):.1f} cm, end error {end_error(optimise(kept)):.1f} cm")
