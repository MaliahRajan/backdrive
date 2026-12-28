"""One joint moving from hanging to a target, with a mass and a delay you can change."""
import math

DT = 0.005                       # physics step, s
TARGET = 1.0                     # wanted angle from hanging, rad
KPS = [1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12]          # stiffness choices, N·m per rad
KDS = [0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6]  # damping choices, N·m per rad/s


def error(kp, kd, mass, delay_ms):
    """Mean distance from the target over 1.5 s, in degrees."""
    inertia = mass * 0.2**2
    weight = mass * 9.81 * 0.2                    # gravity torque when level
    late = delay_ms // 5                          # delay in physics steps
    angle = speed = total = torque = 0.0
    sent = []
    for i in range(300):
        if i % 4 == 0:                            # the policy runs at 50 Hz
            torque = kp * (TARGET - angle) - kd * speed + 0.981 * math.sin(angle)
            torque = max(-2.0, min(2.0, torque))  # motor limit
        sent.append(torque)
        push = sent[i - late] if i >= late else 0.0
        drag = 0.05 * speed + 0.03 * math.tanh(speed / 0.1)
        speed += (push - drag - weight * math.sin(angle)) / inertia * DT
        angle += speed * DT
        total += abs(TARGET - angle)
    return math.degrees(total / 300)


def train(worlds):
    """Try every pair of gains and keep the one with the smallest average error."""
    best = None
    for kp in KPS:
        for kd in KDS:
            score = sum(error(kp, kd, m, d) for m, d in worlds) / len(worlds)
            if best is None or score < best[0]:
                best = (score, kp, kd)
    return best[1], best[2]
