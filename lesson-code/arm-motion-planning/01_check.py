"""Is the straight move in joint space safe? It depends how closely you look."""
from _scene import GOAL_A, GOAL_B, START, first_hit, hit

print("start and goals clear:", not hit(START), not hit(GOAL_A), not hit(GOAL_B))
for name, goal in (("goal A", GOAL_A), ("goal B", GOAL_B)):
    print(name, goal)
    for step in (1, 2, 5, 10, 20, 45):
        found = first_hit(START, goal, step)
        said = "clear" if found is None else f"hits at ({found[0]:.0f}, {found[1]:.0f})"
        print(f"  step {step:2} deg: {said}")
