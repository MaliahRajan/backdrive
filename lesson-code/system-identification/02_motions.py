"""The same method on three motions. The scores say which recordings to trust."""
from _data import fit, miss

print("motion      J       b       c       g    miss here  miss on new motion (N m)")
for name in ("turn", "slow", "rich"):
    p = fit(name)
    print(f"{name:6s} " + " ".join(f"{x:7.3f}" for x in p) + f"   {miss(p, name):8.4f}   {miss(p):8.4f}")
