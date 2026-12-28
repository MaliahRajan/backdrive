# Feeling a push through the motor: from current to force at a fingertip.
KT = 0.36         # N·m for each amp at the OUTPUT of this made-up geared servo
ARM = 0.10        # m from the joint to the fingertip
FRICTION = 0.06   # N·m: we only know friction to within this much

print("current above free motion   torque      force at tip   could really be")
for amps in [0.10, 0.25, 0.50, 1.00]:
    torque = KT * amps
    force = torque / ARM
    low = max(0.0, torque - FRICTION) / ARM
    high = (torque + FRICTION) / ARM
    print(f"{amps:10.2f} A              {torque:.3f} N·m   {force:6.2f} N      {low:.2f} to {high:.2f} N")
