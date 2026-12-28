# Score a follower against the reference with a joint-angle term and a foot-position term.
import importlib, math, sys
sys.dont_write_bytecode = True                    # leave no cache files behind
ref = importlib.import_module("01_reference")      # the program above, saved beside this one

def score(method, shin, lag, k_angle, k_foot, count=50):
    angle_sum = foot_sum = worst = 0.0
    for i in range(count):
        p = i / count
        want_x, want_y = ref.reference_foot(p)
        want_hip, want_knee = ref.solve(want_x, want_y)
        if method == "hold still":
            hip, knee = ref.solve(0.0, -0.32, shin)
        elif method == "copy angles":
            hip, knee = ref.solve(*ref.reference_foot(p - lag))
        else:                                      # copy the foot position, on this leg
            hip, knee = ref.solve(*ref.reference_foot(p - lag), shin)
        x, y = ref.foot(hip, knee, shin)
        miss = math.hypot(x - want_x, y - want_y)
        angle_sum += math.exp(-k_angle * ((hip - want_hip) ** 2 + (knee - want_knee) ** 2))
        foot_sum += math.exp(-k_foot * miss**2)
        worst = max(worst, miss)
    angles, feet = angle_sum / count, foot_sum / count
    return angles, feet, (0.65 * angles + 0.15 * feet) / 0.8, worst * 100

print("follower                    angle term  foot term  total  worst miss")
for method, shin, lag, ka, kf in [("copy angles", 0.2, 0.0, 2, 40), ("copy angles", 0.26, 0.0, 2, 40),
                                  ("copy angles", 0.26, 0.0, 2, 1000), ("copy foot", 0.26, 0.0, 2, 40),
                                  ("hold still", 0.2, 0.0, 2, 40), ("hold still", 0.2, 0.0, 20, 1000)]:
    a, f, t, w = score(method, shin, lag, ka, kf)
    print(f"{method:11} shin {shin:.2f} k {ka:2} {kf:4}  {a:6.2f}     {f:6.2f}    {t:5.2f}  {w:6.1f} cm")
