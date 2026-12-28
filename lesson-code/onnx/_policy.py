"""A tiny policy: 3 numbers in, 12 hidden neurons, 1 torque out. Fitted to copy a controller."""
import math
import numpy as np


def observe(angle, speed):
    """The observation: distance to the target of 1 rad, speed, and the sine of the angle."""
    return np.array([1.0 - angle, speed, math.sin(angle)])


def fit():
    """Fit the network. Returns everything the robot needs to run it."""
    draw = np.random.default_rng(1)
    angle, speed = draw.uniform(-0.2, 1.8, 4000), draw.uniform(-6, 6, 4000)
    inputs = np.column_stack([1 - angle, speed, np.sin(angle)])
    wanted = np.clip(8 * (1 - angle) - 0.5 * speed + 0.981 * np.sin(angle), -2, 2)
    mean, std = inputs.mean(axis=0).round(3), inputs.std(axis=0).round(3)
    scaled = (inputs - mean) / std
    draw = np.random.default_rng(3)
    w1, b1 = draw.normal(0, 0.7, (12, 3)).round(3), draw.uniform(-1.5, 1.5, 12).round(3)
    hidden = np.column_stack([np.tanh(scaled @ w1.T + b1), np.ones(4000)])
    last = np.linalg.solve(hidden.T @ hidden + np.eye(13), hidden.T @ wanted).round(3)
    return {"mean": mean, "std": std, "w1": w1, "b1": b1, "w2": last[:12], "b2": last[12:]}


def act(model, observation, scale=True):
    """Run the network once: scale the inputs, then two layers."""
    x = (observation - model["mean"]) / model["std"] if scale else observation
    hidden = np.tanh(model["w1"] @ x + model["b1"])
    return float(np.clip(model["w2"] @ hidden + model["b2"][0], -2, 2))


def drive(model, late_ms=0, order=(0, 1, 2), scale=True):
    """Run the joint for 1.5 s. Returns the mean distance from the target, in degrees.

    late_ms is how far each action misses its beat. A loop that overruns also starts
    its next tick late, so it makes a new action only every 20 + late_ms milliseconds.
    """
    angle = speed = total = torque = 0.0
    sent = []
    for i in range(300):                          # physics steps of 5 ms
        if i % ((20 + late_ms) // 5) == 0:        # one tick: 20 ms, or longer if late
            torque = act(model, observe(angle, speed)[list(order)], scale)
        sent.append(torque)
        push = sent[i - late_ms // 5] if i >= late_ms // 5 else 0.0
        drag = 0.05 * speed + 0.03 * math.tanh(speed / 0.1)
        speed += (push - drag - 0.981 * math.sin(angle)) / 0.02 * 0.005
        angle += speed * 0.005
        total += abs(1.0 - angle)
    return math.degrees(total / 300)


def shown(error):
    """A joint that has spun round has no sensible error."""
    return f"{error:5.1f} degrees" if error < 90 else "out of control"
