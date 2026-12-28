"""Fifty drives for several parking plans."""
from _cell import park

print("standoff  error  look?  hit table  in reach  grasped")
for standoff, tolerance, look in [(0.29, 0.02, False), (0.29, 0.02, True), (0.29, 0.05, True),
                                  (0.25, 0.05, True), (0.34, 0.05, True), (0.29, 0.10, True)]:
    hit, reach, grasp = park(standoff, tolerance, 3, look)
    print(f"{standoff:6.2f} m  {tolerance * 100:3.0f} cm  {'yes' if look else 'no':5}  "
          f"{hit:9}  {reach:8}  {grasp:7}")
