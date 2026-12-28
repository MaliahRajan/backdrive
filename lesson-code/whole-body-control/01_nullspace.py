import numpy as np

from _body import START, com_x, hand, jac, pinv

J = jac(com_x, START)                          # 1 row: how each joint moves the balance point
N = np.eye(4) - pinv(J) @ J                    # the null space projector
wish = np.radians([0.0, 0.0, 0.0, 10.0]) + np.radians([0.0, 0.0, 10.0, 0.0])   # bend hip and arm

print("J of the centre of mass (cm per radian):", np.round(100 * J[0], 2))
for name, dq in [("as wished", wish), ("through N", N @ wish)]:
    moved = com_x(START + dq) - com_x(START)
    print(f"{name:10s} joints {np.round(np.degrees(dq), 2)} deg -> "
          f"centre of mass moves {100 * moved:5.2f} cm, hand moves "
          f"{100 * np.linalg.norm(hand(START + dq) - hand(START)):5.2f} cm")
