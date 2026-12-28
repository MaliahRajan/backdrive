# How long does a 3-cell, 2.2 Ah pack last? Example figures throughout.
PACK_V, PACK_AH = 11.1, 2.2
USABLE = 0.80                         # stop early, and allow for losses in the pack

energy = PACK_V * PACK_AH
print(f"stored: {energy:.2f} Wh, planned for use: {energy * USABLE:.2f} Wh")
for watts in (5.88, 22.86, 45.06):
    hours = energy * USABLE / watts
    print(f"{watts:6.2f} W  {hours * 60:6.1f} minutes")
