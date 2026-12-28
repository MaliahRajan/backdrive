from flat import grow


def neighbours(grid, square):
    col, row = square
    found = []
    for c, r in ((col, row - 1), (col + 1, row), (col, row + 1), (col - 1, row)):
        if grid[r][c] == ".":
            found.append((c, r))
    return found


def search(grid, start, goal, newest_first):
    """Route length in steps (or None) and the number of squares explored."""
    came_from = {start: None}
    waiting = [start]
    explored = 0
    while waiting:
        if newest_first:
            square = waiting.pop()        # the last one added
        else:
            square = waiting.pop(0)       # the first one added
        explored += 1
        if square == goal:
            steps = 0
            while came_from[square] is not None:
                square = came_from[square]
                steps += 1
            return steps, explored
        for step in neighbours(grid, square):
            if step not in came_from:
                came_from[step] = square
                waiting.append(step)
    return None, explored


grid = grow(15)
start = (3, 9)
print("goal        oldest first          newest first")
for goal in ((8, 9), (3, 2), (21, 9), (16, 9)):
    a_steps, a_explored = search(grid, start, goal, False)
    b_steps, b_explored = search(grid, start, goal, True)
    print(f"{str(goal):9} {a_steps:3} steps, {a_explored:2} seen   {b_steps:3} steps, {b_explored:2} seen")

# Shut the door: make its free square solid, and ask again.
# [:12] is the first 12 characters, [13:] is everything from position 13.
shut = grid.copy()
shut[8] = shut[8][:12] + "#" + shut[8][13:]
steps, explored = search(shut, start, (21, 9), False)
print(f"door shut: route {steps}, after exploring {explored} squares")
