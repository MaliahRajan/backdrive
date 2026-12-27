from importlib import import_module

arm, ult = import_module("01_measures"), import_module("03_ultimate")

# name: (Kp as a share of Ku, Ti as a share of Tu, Td as a share of Tu)
RULES = {
    "classic": (0.6, 1 / 2, 1 / 8),
    "some overshoot": (0.33, 1 / 2, 1 / 3),
    "no overshoot": (0.2, 1 / 2, 1 / 3),
}


def gains(rule, ku, tu):
    kp_share, ti_share, td_share = RULES[rule]
    kp = kp_share * ku
    return kp, kp / (ti_share * tu), kp * td_share * tu


if __name__ == "__main__":
    ku, tu = ult.ultimate()
    for rule in RULES:
        kp, ki, kd = gains(rule, ku, tu)
        print(f"{rule}: Kp {kp:.2f}, Ki {ki:.2f}, Kd {kd:.3f}")
        print(arm.report("  lying flat", arm.simulate(kp, ki, kd, gravity=False)))
        print(arm.report("  upright   ", arm.simulate(kp, ki, kd)))
