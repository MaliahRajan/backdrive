from _slam import TRUTH, dead_reckon, end_error, map_error

print("poses  pose error")
for k in (5, 10, 15, 20, 26):
    print(f"{k:5d}  {end_error(dead_reckon(k)):7.1f} cm")
print(f"map drawn with the true poses:      {map_error(TRUTH):5.1f} cm from the walls")
print(f"map drawn with odometry's poses:    {map_error(dead_reckon()):5.1f} cm")
