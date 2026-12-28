from flat import grow

for line in grow(15):
    print(line)

print()
print("radius  free squares  free squares in the doorway")
for radius_cm in (0, 10, 15, 25, 30):
    grown = grow(radius_cm)
    free = 0
    for line in grown:
        free += line.count(".")
    doorway = 0
    for row in (7, 8, 9):
        if grown[row][12] == ".":
            doorway += 1
    print(f"{radius_cm:3} cm  {free:8}  {doorway:16}")
