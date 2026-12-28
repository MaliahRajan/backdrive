"""Best-first search on the flat. weight 0 is Dijkstra's algorithm, weight 1 is A*."""
import heapq


def neighbours(grid, square):
    col, row = square
    found = []
    for c, r in ((col, row - 1), (col + 1, row), (col, row + 1), (col - 1, row)):
        if grid[r][c] == ".":
            found.append((c, r))
    return found


def manhattan(a, b):
    """Steps needed if nothing were in the way."""
    return abs(a[0] - b[0]) + abs(a[1] - b[1])


def search(grid, start, goal, weight=1, extra=None):
    """Return (route or None, cost, the squares explored). extra adds to the cost of some steps."""
    cost = {start: 0}
    came_from = {start: None}
    done = {}
    added = 0
    hint = weight * manhattan(start, goal)
    heap = [(hint, hint, added, start)]
    while heap:
        _, _, _, square = heapq.heappop(heap)      # smallest total first
        if square in done:
            continue                               # an old, dearer entry
        done[square] = True
        if square == goal:
            route = []
            while square is not None:
                route.append(square)
                square = came_from[square]
            route.reverse()
            return route, cost[goal], done
        for step in neighbours(grid, square):
            new_cost = cost[square] + 1
            if extra is not None:
                new_cost += extra.get(step, 0)
            if step not in done and (step not in cost or new_cost < cost[step]):
                cost[step] = new_cost
                came_from[step] = square
                hint = weight * manhattan(step, goal)
                added += 1
                heapq.heappush(heap, (new_cost + hint, hint, added, step))
    return None, None, done


if __name__ == "__main__":
    small = ["#####", "#...#", "#.#.#", "#...#", "#####"]
    route, cost, done = search(small, (1, 1), (3, 3))
    print(route)
    print(f"cost {cost}, explored {len(done)} squares")
