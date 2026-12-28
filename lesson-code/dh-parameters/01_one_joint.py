"""One row of a DH table is one 4 by 4 transform. Read the frame from its columns."""
from _dh import dh, show

T = dh(90, 0.20, 0.10, 0)
print("row: alpha=90 deg, a=0.20 m, d=0.10 m, theta=0")
for name, column in zip(("x axis", "y axis", "z axis", "origin"), T[:3].T):
    print(f"  new {name}  {show(column)}")
