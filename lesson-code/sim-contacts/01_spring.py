# A 0.2 kg box falls 10 cm on to a floor made of a spring and a damper.
import math

MASS, G = 0.2, 9.81

def drop(stiffness, ratio, dt):
    # ratio 1 means a damper of 2 x sqrt(k x m), just enough to stop bouncing
    damping = 2 * ratio * math.sqrt(stiffness * MASS)
    height, speed = 0.1, 0.0             # metres above the floor, metres per second
    deepest, rebound, hit = 0.0, 0.0, False
    for _ in range(round(1.0 / dt)):     # one second
        force = 0.0
        if height < 0:                   # the box has sunk into the floor
            hit = True
            force = max(0.0, -stiffness * height - damping * speed)
        speed += (force / MASS - G) * dt
        height += speed * dt
        deepest = max(deepest, -height)
        if hit:
            rebound = max(rebound, height)
    return deepest, rebound

print("stiffness  damping  step     deepest   rebound")
for stiffness, ratio, dt in [(500, 0.5, 0.001), (5000, 0.5, 0.001), (5000, 1.0, 0.001),
                             (5000, 0.0, 0.001), (20000, 0.0, 0.001), (20000, 0.0, 0.01)]:
    deepest, rebound = drop(stiffness, ratio, dt)
    print(f"{stiffness:6d} N/m   {ratio:3.1f}   {dt*1000:4.1f} ms  {deepest*1000:7.1f} mm  {rebound*1000:7.1f} mm")
print(f"at rest the box sinks m g / k: {MASS*G/5000*1000:.2f} mm for 5000 N/m")
