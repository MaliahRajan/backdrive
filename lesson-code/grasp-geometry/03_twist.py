"""Gripping away from the middle: the weight tries to swing the box between the pads."""
mass = 0.2
gamma = 0.005      # m, how much twisting friction each pad gives per newton (assumed)
squeeze = 5        # N at each pad

limit = 2 * gamma * squeeze
for offset_cm in [0, 1, 3, 6]:
    torque = mass * 9.81 * offset_cm / 100
    verdict = "stays" if torque <= limit else "swings"
    print(f"grip {offset_cm} cm from the middle: torque {torque:.3f} N·m, limit {limit:.3f} N·m, {verdict}")
