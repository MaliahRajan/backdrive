"""What different chunk lengths do at the pause."""
from _chunk import DEMO_D, chunk, run

print("distances seen in the demonstration:", DEMO_D)
print("\nchunk asked for at d = 5, seven steps long:", chunk(5, 7))
print("\n  k   distance left after 24 steps   times asked")
for k in [1, 2, 3, 4, 8, 16]:
    trace, asked = run(k)
    print(f"{k:3d}   {trace[-1]:12.1f} cm              {asked:5d}")
