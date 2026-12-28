from _nav import costmap

costs = costmap(set(), 15, True)
print("columns 8 to 16 of rows 5 to 11: # forbidden, digits are cost in fiftieths, . free")
for r in range(5, 12):
    print(" ".join("#" if costs[c, r] >= 253 else str(costs[c, r] // 50) if costs[c, r] else "." for c in range(8, 17)))
