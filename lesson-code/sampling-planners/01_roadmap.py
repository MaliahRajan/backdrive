"""A probabilistic roadmap: random points, short straight links, then a graph search."""
import heapq

from room import Random, clear, distance, segment_clear

START, GOAL = (70, 190), (430, 190)


def roadmap(count, neighbours, seed):
    """Return the points (start and goal first) and, for each, the points it links to."""
    random = Random(seed)
    points = [START, GOAL]
    while len(points) < count + 2:
        p = (random.next() * 480, random.next() * 320)
        if clear(*p):
            points.append(p)
    links = [set() for _ in points]
    for i, p in enumerate(points):
        nearest = sorted(range(len(points)), key=lambda j: distance(p, points[j]))
        for j in nearest[1:neighbours + 1]:
            if j not in links[i] and segment_clear(p, points[j]):
                links[i].add(j)
                links[j].add(i)
    return points, links


def shortest(points, links):
    """Dijkstra's algorithm from point 0 to point 1. Returns (route, length) or (None, None)."""
    best = {0: 0.0}
    came_from = {0: None}
    heap = [(0.0, 0)]
    while heap:
        length, i = heapq.heappop(heap)
        if i == 1:
            route = []
            while i is not None:
                route.append(points[i])
                i = came_from[i]
            return route[::-1], length
        if length > best[i]:
            continue
        for j in links[i]:
            new = length + distance(points[i], points[j])
            if new < best.get(j, float("inf")):
                best[j] = new
                came_from[j] = i
                heapq.heappush(heap, (new, j))
    return None, None


if __name__ == "__main__":
    print("route length in cm when each point tries to link to its 4, 6 or 10 nearest")
    print("points     4     6    10")
    for count in (25, 50, 100, 200, 400):
        row = f"{count:6}"
        for neighbours in (4, 6, 10):
            route, length = shortest(*roadmap(count, neighbours, seed=3))
            row += f"  {length:4.0f}" if route else "  none"
        print(row)
