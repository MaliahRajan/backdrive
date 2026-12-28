robot = {"name": "Pip", "speed_cm_s": 20, "limit_cm": 30}
position_cm = (40, 25)        # a tuple: x and y, which belong together

print(robot["name"], "stops at", robot["limit_cm"], "cm")
robot["speed_cm_s"] = 10      # change one entry

for key, value in robot.items():
    print(f"  {key}: {value}")

x_cm, y_cm = position_cm      # unpack the pair into two names
print(f"x = {x_cm} cm, y = {y_cm} cm")
