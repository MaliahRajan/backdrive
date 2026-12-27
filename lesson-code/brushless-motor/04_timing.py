POLE_PAIRS = 7
LOOP_HZ = 20_000      # an example current-loop rate


def electrical_hz(rpm, pole_pairs=POLE_PAIRS):
    return rpm / 60 * pole_pairs


if __name__ == "__main__":
    print(" rpm   electrical Hz   one sector ms   loop updates per electrical turn")
    for rpm in [60, 600, 3000, 12000]:
        hz = electrical_hz(rpm)
        print(f"{rpm:5d}   {hz:13.0f}   {1000 / (6 * hz):13.3f}   {LOOP_HZ / hz:10.0f}")
