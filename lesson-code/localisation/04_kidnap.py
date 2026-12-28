from _mcl import run

print("fresh share  found before the kidnap  found 40 steps after (20 runs)")
for fresh in (0.0, 0.05, 0.2):
    before = after = 0
    for s in range(1, 21):
        before += run("S" * 10, n=500, known=True, fresh=fresh, seed=s)["error"] < 30
        after += run("S" * 10 + "K" + "S" * 40, n=500, known=True, fresh=fresh, seed=s)["error"] < 30
    print(f"{fresh:11.2f}  {before:23d}  {after:25d}")
