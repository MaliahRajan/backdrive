# One step of a made-up walking robot, term by term.
import math

command, actual = 0.3, 0.2                       # forward speed asked for and got, m/s
changes = [0.3] * 10                             # change in each joint target since the last step, rad

track = math.exp(-(command - actual) ** 2 / 0.1)
jerk = sum(c * c for c in changes)
for weight in [-0.1, -1.0]:
    terms = {"track the speed (weight 2)": 2.0 * track,
             f"change of action (weight {weight})": weight * jerk}
    for name, value in terms.items():
        print(f"{name:34} {value:6.2f}")
    print(f"{'total':34} {sum(terms.values()):6.2f}")
