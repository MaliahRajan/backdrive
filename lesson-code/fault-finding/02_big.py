# The longer the chain, the more halving saves.
import math

print("parts   one by one (worst)   halving (worst)")
for parts in [7, 16, 100, 1000]:
    print(f"{parts:5d}   {parts - 1:12d}         {math.ceil(math.log2(parts)):9d}")
