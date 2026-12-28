# Four values, each with a name.
gap_cm = 100            # a whole number (int)
speed_cm_s = 20.0       # a number with a decimal point (float)
robot_name = "Pip"      # text (str)
motors_on = True        # yes or no (bool)

print(robot_name, "starts", gap_cm, "cm from the wall")
print(type(gap_cm))
print(type(speed_cm_s))
print(type(robot_name))
print(type(motors_on))

gap_cm = gap_cm - 10    # work out the right side, then move the name
print("after one move:", gap_cm)
