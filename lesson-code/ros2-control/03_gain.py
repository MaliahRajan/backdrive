# How gz_ros2_control turns a position command into a joint speed, step by step:
# speed = gain * error * update_rate. Ideal joint, no limits and no physics.
RATE = 100                      # controller updates each second


def follow(gain, steps):
    angle, out = 0.0, []
    for _ in range(steps):
        speed = gain * (1.0 - angle) * RATE
        angle += speed / RATE
        out.append(angle)
    return out


for gain in [0.1, 1.0, 1.5, 2.1]:
    path = follow(gain, 6)
    print(f'gain {gain:3.1f}: ' + ' '.join(f'{a:6.3f}' for a in path))
print(f'time constant at gain 0.1: {1 / (0.1 * RATE):.2f} s')
print(f'gain 0.1 after 10 updates (0.10 s): {follow(0.1, 10)[-1]:.3f}')
