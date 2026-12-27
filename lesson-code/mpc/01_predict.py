import numpy as np

J, b = 0.02, 0.05             # inertia (kg·m²) and friction (N·m per rad/s)
T = 0.02                      # seconds between decisions
decay = np.exp(-b / J * T)    # share of the speed that friction leaves after T
s = (1 - decay) * J / b

A = np.array([[1, s], [0, decay]])            # where the joint drifts on its own
B = np.array([(T - s) / b, (1 - decay) / b])  # what 1 N·m held for T adds

Q = np.diag([10.0, 0.01])     # price of angle error and of speed
R = 0.1                       # price of torque


def predict(x, plan):
    """States after each torque in the plan. x is [angle error, speed]."""
    states = []
    for u in plan:
        x = A @ x + B * u
        states.append(x)
    return np.array(states)


def cost(x, plan):
    return sum(z @ Q @ z + R * u * u for z, u in zip(predict(x, plan), plan))


START = np.array([-1.0, 0.0])  # 1 rad short of the target, at rest
PLANS = {
    "do nothing": [0.0] * 25,
    "push all the way": [0.2] * 25,
    "push, then brake": [0.2] * 14 + [-0.2] * 6 + [0.0] * 5,
}

if __name__ == "__main__":
    print(f"A = {A.round(5).tolist()}")
    print(f"B = {B.round(5).tolist()}")
    for name, plan in PLANS.items():
        end = predict(START, plan)[-1]
        print(f"{name:17s} ends {end[0]:+.2f} rad from target at {end[1]:+.2f} rad/s, "
              f"cost {cost(START, plan):6.1f}")
