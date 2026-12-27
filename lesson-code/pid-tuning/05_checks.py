from importlib import import_module

arm = import_module("01_measures")
KP, KI, KD = 6, 12, 0.3

if __name__ == "__main__":
    for ms in [1, 10, 20, 30]:
        print(arm.report(f"loop {ms:2} ms   ", arm.simulate(KP, KI, KD, period=ms / 1000)))
    for load in [1, 2, 3]:
        print(arm.report(f"weight x{load}   ", arm.simulate(KP, KI, KD, load=load)))
    for target in [10, 30, 90]:
        print(arm.report(f"step {target:2} deg  ", arm.simulate(KP, KI, KD, target=target), target))
