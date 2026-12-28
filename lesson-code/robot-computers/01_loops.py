# A made-up model of late loop starts. These are not measurements of any computer.
def run(board, period, busy):
    x = 1
    def chance():                      # a repeatable "random" number from 0 to 1
        nonlocal x
        x = (x * 75 + 74) % 65537
        return x / 65537

    work = 0.2 if board == "microcontroller" else 0.05     # ms of work per loop
    missed, worst = 0, 0.0
    for _ in range(1000):
        a, b = chance(), chance()
        late = 0.01
        if board == "small computer":
            if a < (0.05 if busy else 0.01):               # now and then, a long wait
                late = b * (20 if busy else 4)
            else:
                late = b * 0.1
        worst = max(worst, late)
        if work + late > period:
            missed += 1
    return missed, worst

print("computer          other work   worst late   missed of 1000 (every 2 ms)")
for board, busy in (("microcontroller", False), ("small computer", False), ("small computer", True)):
    missed, worst = run(board, 2.0, busy)
    print(f"{board:17} {'busy' if busy else 'quiet':10} {worst:7.2f} ms   {missed:5}")
