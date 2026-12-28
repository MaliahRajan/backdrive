from _lip import HALF_FOOT, capture, move

v = 0.6                        # a push too hard for the ankles
STEP_TIME = 0.2                # seconds to lift a foot and put it down
x, v_at = move(0.0, v, HALF_FOOT, STEP_TIME)     # meanwhile the ankles push at the toe
xi = capture(x, v_at)
print(f"capture point at the push:    {100 * capture(0, v):5.1f} cm")
print(f"capture point after {STEP_TIME} s:    {100 * xi:5.1f} cm")
print(f"the new ankle may land from {100 * (xi - HALF_FOOT):.1f} to {100 * (xi + HALF_FOOT):.1f} cm ahead")
for slow in (0.3, 0.4):
    x, v_at = move(0.0, v, HALF_FOOT, slow)
    print(f"a step taking {slow} s would have to reach {100 * (capture(x, v_at) - HALF_FOOT):.1f} cm or more")
