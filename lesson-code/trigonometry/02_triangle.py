import math

angle = math.radians(30)
print(f"sin 30 = {math.sin(angle):.3f}")
print(f"cos 30 = {math.cos(angle):.3f}")
print(f"tan 30 = {math.tan(angle):.3f}")

# The mistake everyone makes once: passing degrees.
print(f"math.sin(30) = {math.sin(30):.3f}")
