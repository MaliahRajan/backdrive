# The speed at t = 2 s, measured over shorter and shorter intervals.
def position_cm(t_s):
    return 5 * t_s * t_s

t_s = 2
for h_s in [2, 1, 0.5, 0.1, 0.01, 0.001]:
    rate = (position_cm(t_s + h_s) - position_cm(t_s)) / h_s
    print(f"h = {h_s:<5} s   average speed {rate:.3f} cm/s")
