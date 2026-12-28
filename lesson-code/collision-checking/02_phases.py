import importlib

shapes = importlib.import_module("01_shapes")

# Furniture and the dividing wall of the flat, as boxes in cm: (left, top, right, bottom).
THINGS = [
    (240, 20, 260, 140), (240, 200, 260, 300),      # dividing wall
    (80, 80, 140, 120), (60, 240, 160, 280),        # table, sofa
    (160, 20, 220, 40), (360, 20, 460, 80),         # shelf, bed
    (320, 140, 400, 160), (380, 160, 400, 220), (320, 220, 400, 240),  # desk
]

radius = 15
exact_all, exact_after, hits = 0, 0, 0
for x in range(30, 451, 5):
    for y in range(40, 281, 5):
        around = (x - radius, y - radius, x + radius, y + radius)
        for thing in THINGS:
            exact_all += 1
            if shapes.boxes_touch(around, thing):   # cheap first test
                exact_after += 1
                if shapes.circle_touches_box(x, y, radius, thing):
                    hits += 1

print(f"places x things        : {exact_all}")
print(f"left for the exact test: {exact_after}")
print(f"real touches           : {hits}")
