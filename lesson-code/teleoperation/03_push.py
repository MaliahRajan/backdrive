"""Why the action is the leader's angle and not the follower's: the difference is the push."""
STIFFNESS = 0.05          # newton metres of torque for each degree of error (a made-up servo)
TABLE = 30.0              # the follower's joint cannot pass 30 degrees: something is in the way

print("leader  follower  torque pushing on the obstacle")
for leader in [10, 20, 30, 35, 40]:
    follower = min(leader, TABLE)
    torque = STIFFNESS * (leader - follower)
    print(f"{leader:4d}    {follower:6.0f}    {torque:.2f} N m")
