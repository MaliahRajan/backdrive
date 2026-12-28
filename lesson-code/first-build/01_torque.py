# Torque at the shoulder and elbow of the arm held straight out, the worst case.
G = 9.81
L1, L2 = 0.10, 0.08          # link lengths, m
M1, M2 = 0.015, 0.010        # printed links, kg: estimates, weigh yours
SERVO = 0.018                # elbow servo, kg, from the XL330 manual
STALL = 0.52                 # N m at 5 V
LIMIT = STALL / 3            # our holding limit

print("payload g   shoulder N m   elbow N m   within limit")
for grams in [0, 25, 50, 75, 100]:
    p = grams / 1000
    shoulder = G * (M1 * L1 / 2 + SERVO * L1 + M2 * (L1 + L2 / 2) + p * (L1 + L2))
    elbow = G * (M2 * L2 / 2 + p * L2)
    print(f"{grams:9}   {shoulder:12.3f}   {elbow:9.3f}   {'yes' if shoulder <= LIMIT else 'NO'}")
