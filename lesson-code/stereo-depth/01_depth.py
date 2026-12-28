f, B = 500.0, 0.06          # focal length in pixels, cameras 6 cm apart

print("depth Z    disparity    next whole step    gap in depth")
for Z in (0.3, 0.6, 1.2, 2.5):
    d = f * B / Z
    closer_step = f * B / (round(d) - 1)     # depth if d were one pixel less
    print(f"{Z:5.1f} m    {d:6.1f} px       {closer_step:8.3f} m     {100 * (closer_step - Z):7.1f} cm")
