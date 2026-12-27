# Play in each gear stage, seen at the output and at the end of the arm.
import math

ARM = 0.2                      # m
ratios = [5, 5, 4]             # stage 1 is next to the motor
play = [1.0, 1.0, 1.0]         # degrees at each stage's own output gear (assumed)

total = 0.0
for i, degrees in enumerate(play):
    after = math.prod(ratios[i + 1:])     # later stages shrink this play
    seen = degrees / after
    total += seen
    print(f"stage {i + 1}: {degrees} deg / {after:2d} = {seen:.3f} deg at the joint")
print(f"total play at the joint: {total:.2f} deg")
print(f"movement at the arm's end: {ARM * math.radians(total) * 1000:.1f} mm")
