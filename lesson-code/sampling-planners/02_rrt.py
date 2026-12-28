"""A rapidly exploring random tree (RRT) from the start towards the goal."""
from room import Random, distance, segment_clear

START, GOAL = (70, 190), (430, 190)


def rrt(seed, step=40, tries=600, bias=0.05, spacing=5):
    """Return (nodes, parent of each node, route or None, tries used)."""
    random = Random(seed)
    nodes, parent = [START], [None]
    for attempt in range(1, tries + 1):
        if random.next() < bias:
            sample = GOAL
        else:
            sample = (random.next() * 480, random.next() * 320)
        i = min(range(len(nodes)), key=lambda k: distance(nodes[k], sample))
        near = nodes[i]
        d = distance(near, sample)
        if d == 0:
            continue
        reach = min(step, d)
        new = (near[0] + (sample[0] - near[0]) * reach / d,
               near[1] + (sample[1] - near[1]) * reach / d)
        if not segment_clear(near, new, spacing):
            continue
        nodes.append(new)
        parent.append(i)
        if distance(new, GOAL) <= step and segment_clear(new, GOAL, spacing):
            nodes.append(GOAL)
            parent.append(len(nodes) - 2)
            route, k = [], len(nodes) - 1
            while k is not None:
                route.append(nodes[k])
                k = parent[k]
            return nodes, parent, route[::-1], attempt
    return nodes, parent, None, tries


def length(route):
    return sum(distance(a, b) for a, b in zip(route, route[1:]))


if __name__ == "__main__":
    print("seed  tries  nodes  route length")
    for seed in range(1, 7):
        nodes, _, route, used = rrt(seed)
        found = f"{length(route):.0f} cm" if route else "no route"
        print(f"{seed:4}  {used:5}  {len(nodes):5}  {found}")
