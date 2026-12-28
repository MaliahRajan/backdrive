# A stick on a motor, balancing upright. The environment is two functions.
import math

DT, LENGTH, MASS, TORQUE = 0.02, 0.2, 0.5, 0.4

def reset(lean):
    return (lean, 0.0)                      # state: angle from upright (rad), speed (rad/s)

def step(state, action):                    # action: -1, 0 or +1
    angle, speed = state
    speed += (9.81 / LENGTH * math.sin(angle) + action * TORQUE / (MASS * LENGTH**2)) * DT
    angle += speed * DT
    fallen = abs(angle) > 0.5
    reward = 0.0 if fallen else 1.0         # one point for each step still up
    return (angle, speed), reward, fallen

for name, action in [("always push +1", 1), ("never push   ", 0)]:
    state, score = reset(0.05), 0.0
    for t in range(200):                    # an episode lasts at most 200 steps (4 s)
        state, reward, fallen = step(state, action)
        score += reward
        if fallen:
            break
    print(f"{name}: score {score:.0f}, fallen {fallen}, angle {state[0]:+.3f} rad")
