# Pick one of three speeds from the gap.
gap_cm = 45

if gap_cm <= 30:
    speed_cm_s = 0
    print("stop")
elif gap_cm <= 50:
    speed_cm_s = 10
    print("slow down")
else:
    speed_cm_s = 20
    print("full speed")

print(f"gap {gap_cm} cm, speed {speed_cm_s} cm/s")
