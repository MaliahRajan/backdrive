from importlib import import_module

arm = import_module("01_measures")

STAGES = [
    ("Step 1, P only", [(1, 0, 0), (2, 0, 0), (4, 0, 0)]),
    ("Step 2, add D", [(6, 0, 0.1), (6, 0, 0.2), (6, 0, 0.3)]),
    ("Step 3, add I", [(6, 4, 0.3), (6, 12, 0.3), (6, 40, 0.3)]),
]

if __name__ == "__main__":
    for title, gains in STAGES:
        print(title)
        for kp, ki, kd in gains:
            print(arm.report(f"  Kp {kp} Ki {ki:2} Kd {kd:.1f}", arm.simulate(kp, ki, kd)))
