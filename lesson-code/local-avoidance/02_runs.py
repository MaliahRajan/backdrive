"""Whole drives: a bag in the way to a doorway, and a U-shaped desk."""
from dwa import drive

print("scene    path  horizon  result          time")
for scene in ("doorway", "desk"):
    for guided in (False, True):
        for horizon in (0.2, 1.0):
            run = drive(scene, guided=guided, horizon=horizon)
            print(f"{scene:8} {'yes' if guided else 'no':4}  {horizon:5.1f} s  {run['result']:14} {run['time']:5.1f} s")
