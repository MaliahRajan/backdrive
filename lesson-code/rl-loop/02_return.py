# The return: all the rewards of an episode, later ones counting for less.
def returns(rewards, gamma):
    total = 0.0
    for k in range(len(rewards)):           # k counts the steps from now
        total += gamma**k * rewards[k]
    return total

soon = [1, 1, 1, 0, 0, 0]       # points early
late = [0, 0, 0, 1, 1, 1]       # the same points later
for gamma in (1.0, 0.9, 0.5):
    print(f"gamma {gamma}: soon {returns(soon, gamma):.3f}   late {returns(late, gamma):.3f}")
print(f"100 rewards of 1 at gamma 0.99: {returns([1] * 100, 0.99):.1f}")
