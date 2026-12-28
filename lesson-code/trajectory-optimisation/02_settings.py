from path import descend, gap_along_line, gap_at_points, guess

print("Number of pieces (first guess above)")
print("pieces  room at waypoints  room along the line")
for pieces in (3, 4, 8, 16, 32):
    path, _ = descend(guess("above", pieces), rounds=5000)
    print(f"{pieces:6}  {gap_at_points(path):17.1f}  {gap_along_line(path):19.1f}")

print()
print("Weight of the obstacle term (16 pieces)")
for weight in (0.01, 0.1, 0.5, 2.0, 8.0):
    path, _ = descend(guess("above", 16), weight=weight, rounds=5000)
    print(f"weight {weight:4}: room {gap_along_line(path):6.1f} cm")

print()
print("Step size (smooth 1, weight 2)")
for step in (0.01, 0.04, 0.06):
    path, fine = descend(guess("above", 16), step=step)
    print(f"step {step}: {f'room {gap_along_line(path):.1f} cm' if fine else 'blew up'}")
