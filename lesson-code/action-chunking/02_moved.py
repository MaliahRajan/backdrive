"""The box moves 3 cm after nine steps. Whole chunks against temporal ensembling."""
from _chunk import run

print("        run the whole chunk       temporal ensemble")
print("  k     left at end   asked       left at end   asked")
for k in [2, 4, 8, 12, 16, 24]:
    a, a_asked = run(k, box_moves=True)
    b, b_asked = run(k, ensemble=True, box_moves=True)
    print(f"{k:3d}     {abs(a[-1]):6.1f} cm    {a_asked:4d}        {abs(b[-1]):6.1f} cm    {b_asked:4d}")
