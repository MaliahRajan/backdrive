# A tracking term: 1 when the speed is exactly right, falling towards 0 as it misses.
import math

print("error (m/s)   width 0.25   width 0.1   penalty -error**2")
for error in [0.0, 0.1, 0.25, 0.5, 1.0, 2.0]:
    wide = math.exp(-error**2 / 0.25)
    narrow = math.exp(-error**2 / 0.1)
    print(f"{error:11.2f}   {wide:10.3f}   {narrow:9.3f}   {-error**2 + 0:17.3f}")
