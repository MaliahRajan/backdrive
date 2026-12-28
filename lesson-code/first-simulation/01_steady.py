# Position from speed: add up small steps.
position = 0.0   # metres
speed = 0.5      # metres each second
dt = 0.5         # length of one time step, in seconds

print("time   position")
for step in range(1, 5):
    position = position + speed * dt
    print(f"{step * dt:4.1f}   {position:.2f} m")
