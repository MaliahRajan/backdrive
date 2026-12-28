from _slam import TRUE_CLOSURES, dead_reckon, end_error, map_error, optimise

print("                    end error   map error")
for name, poses in (("odometry only", dead_reckon()),
                    ("end matched", optimise(TRUE_CLOSURES[1:])),
                    ("both closures", optimise(TRUE_CLOSURES))):
    print(f"{name:18s}{end_error(poses):8.1f} cm  {map_error(poses):7.1f} cm")
