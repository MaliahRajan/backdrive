from _gait import LEGS, TROT, WALK, down

for name, offsets, duty in [("walk", WALK, 0.75), ("trot", TROT, 0.5), ("flying trot", TROT, 0.35)]:
    print(f"{name}, duty factor {duty}   (# foot down, . foot in the air)")
    rows = {leg: "".join("#" if down(leg, (i + 0.5) / 40, offsets, duty) else "." for i in range(40))
            for leg in LEGS}
    for leg in LEGS:
        print(f"  {leg} {rows[leg]}")
    counts = [sum(rows[leg][i] == "#" for leg in LEGS) for i in range(40)]
    print(f"  feet down: at least {min(counts)}, at most {max(counts)}")
