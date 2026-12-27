from importlib import import_module

lqr = import_module("02_riccati")
compare = import_module("03_compare")

if __name__ == "__main__":
    for torque in [0.2, 1.0, 5.0]:
        Q, R = lqr.weights(max_torque=torque)
        K, _, _ = lqr.riccati(*lqr.model(), Q, R)
        _, settled, over, peak = compare.score(K[0], K[1])
        print(f"accept {torque:3.1f} N·m: K = [{K[0]:5.2f}, {K[1]:4.2f}], "
              f"settles {settled:4.2f} s, overshoot {over:2.0f}%, peak {peak:5.2f} N·m")

    Ad, Bd = lqr.model()
    Q, R = lqr.weights()
    a, _, _ = lqr.riccati(Ad, Bd, Q, R)
    b, _, _ = lqr.riccati(Ad, Bd, 7 * Q, 7 * R)
    print(f"Q and R both times 7: K changes by {abs(a - b).max():.6f}")
