# A simplified fuse: it blows above its rating, at once. A real one takes time, so read its data sheet.
NORMAL = 4.06                          # amps, the example robot with both motors stalled
WIRE = 8.0                             # amps this example wire can carry safely
MARGIN = 0.75                          # this course's rule: run a fuse at no more than 3/4 of its rating

print(f"rating needed: at least {NORMAL / MARGIN:.2f} A, at most {WIRE:g} A")
for fuse in (3, 4, 5, 7.5, 10, 20):
    if fuse < NORMAL:
        verdict = "blows with nothing wrong"
    elif fuse < NORMAL / MARGIN:
        verdict = "too little margin"
    elif fuse > WIRE:
        verdict = "lets the wire overheat"
    else:
        verdict = "suits this load and wire"
    print(f"{fuse:4g} A fuse: {verdict}")
