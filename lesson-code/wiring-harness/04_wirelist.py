# Check a wiring list for mistakes before cutting any wire.
wires = [
    ("W1", "fuse", "switch", "red"),
    ("W2", "switch", "hub plus", "red"),
    ("W3", "hub minus", "battery minus", "black"),
    ("W4", "hub data", "servo 1 data", "yellow"),
    ("W4", "servo 1 data", "servo 2 data", "yellow"),
    ("W5", "hub plus", "servo 1 plus", "black"),
]
seen = []
for label, start, end, colour in wires:
    if label in seen:
        print(label, "is used twice")
    seen.append(label)
    if "plus" in end and colour == "black":
        print(label, "goes to a plus terminal but is black")
