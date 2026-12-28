"""The same path and robot, with six lookahead distances."""
from pursuit import follow

print("speed 0.3 m/s, motor lag 0.6 s")
print("lookahead  result         time  furthest from path")
for look in (0.05, 0.15, 0.30, 0.45, 0.60, 0.80):
    run = follow(look, speed=0.3, lag=0.6)
    result = "arrived" if run["arrived"] else "hit a wall" if run["hit"] else "timed out"
    print(f"{look:7.2f} m  {result:11}  {run['time']:5.1f} s  {run['worst'] * 100:6.1f} cm")
