"""A toy navigation stack for the flat: costmaps, a planner, a follower and recoveries."""
import heapq
import math
from _flat import CELL, MAP

START, GOAL = (3, 9), (21, 5)
TRUE_RADIUS = 15  # the robot's real radius, cm
SIGHT = 6         # how many squares away the sensor sees
BOXES = {"none": [], "open": [(16, 5)], "doorway": [(12, 7), (12, 8), (12, 9)], "gone": []}
SIZE = [(c, r) for r in range(len(MAP)) for c in range(len(MAP[0]))]


def distance(cell, solids):
    """Centre of a square to the nearest solid square, cm."""
    x, y = cell[0] * CELL + CELL / 2, cell[1] * CELL + CELL / 2
    return min(math.hypot(max(c * CELL - x, 0, x - (c + 1) * CELL), max(r * CELL - y, 0, y - (r + 1) * CELL))
               for c, r in solids)


WALLS = [(c, r) for c, r in SIZE if MAP[r][c] == "#"]


def costmap(seen, radius, inflate):
    """Cost of every square: 253 is forbidden for the robot's centre, 0 is as good as any."""
    solids = WALLS + sorted(seen)
    costs = {}
    for cell in SIZE:
        d = distance(cell, solids)
        if cell in solids or d <= radius:
            costs[cell] = 253
        else:
            costs[cell] = int(252 * math.exp(-0.1 * (d - radius))) if inflate else 0
    return costs


def plan(costs, start, goal):
    """A* with a price for driving near things. Returns a list of squares, or None."""
    queue, came, best, order = [(0, 0, start)], {start: None}, {start: 0.0}, 0
    while queue:
        _, _, here = heapq.heappop(queue)
        if here == goal:
            path = []
            while here != start:
                path.append(here)
                here = came[here]
            return path[::-1]
        c, r = here
        for step in ((c, r - 1), (c + 1, r), (c, r + 1), (c - 1, r)):
            if costs.get(step, 253) >= 253:
                continue
            total = best[here] + 1 + costs[step] / 50
            if step not in best or total < best[step]:
                best[step], came[step] = total, here
                order += 1
                guess = abs(step[0] - goal[0]) + abs(step[1] - goal[1])
                heapq.heappush(queue, (total + guess, order, step))
    return None


def navigate(radius=15, inflate=True, box="none", recover=True):
    """Drive from START to GOAL, replanning at every square."""
    real = set(BOXES[box])
    seen = set(BOXES["doorway"]) if box == "gone" else set()  # "gone": a box remembered but no longer there
    here, path, log, scraped, tries, old = START, [START], [], False, 0, None
    for _ in range(200):
        near = {cell for cell in SIZE if math.dist(cell, here) <= SIGHT}
        seen = (seen - near) | (real & near)  # look: add what is there, forget what is not
        route = plan(costmap(seen, radius, inflate), here, GOAL)
        if route is None:
            if not recover or tries == 3:
                log.append("goal failed: no path")
                return {"arrived": False, "scraped": scraped, "path": path, "log": log, "seen": seen}
            tries += 1
            if tries == 1:
                log.append("no path: clear the costmap")
                seen = set()
            else:
                log.append("no path: wait and look again")
            continue
        if old is not None and len(route) > len(old):
            log.append(f"new path at square {here}, {len(route) - len(old)} squares longer")
        old = route[1:]
        here = route[0]
        path.append(here)
        if distance(here, WALLS + sorted(real)) < TRUE_RADIUS:
            scraped = True
        if here == GOAL:
            log.append("goal reached")
            return {"arrived": True, "scraped": scraped, "path": path, "log": log, "seen": seen}
    log.append("goal failed: too long")
    return {"arrived": False, "scraped": scraped, "path": path, "log": log, "seen": seen}
