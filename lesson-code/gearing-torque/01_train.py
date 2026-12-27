# A two-stage gear train: how ratios combine.
stages = [(12, 60), (15, 60)]   # (driving teeth, driven teeth)

motor_speed = 400.0             # rad/s, the example motor while giving 0.01 N·m
motor_torque = 0.01             # N·m the motor is giving

total = 1.0
for i, (driving, driven) in enumerate(stages, 1):
    ratio = driven / driving
    total *= ratio
    print(f"stage {i}: {driven}/{driving} teeth = {ratio:.0f}:1")

speed = motor_speed / total
torque = motor_torque * total   # ideal gears: nothing lost
print(f"total ratio   {total:.0f}:1")
print(f"output speed  {speed:.1f} rad/s")
print(f"output torque {torque:.2f} N·m")
print(f"power in  {motor_torque * motor_speed:.1f} W")
print(f"power out {torque * speed:.1f} W")
