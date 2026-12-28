# A publisher sends 20 messages, one every 100 ms. The callback takes 250 ms.
# Only the newest `depth` waiting messages are kept. A model, not ROS.

def handled(depth, busy=250, count=20, period=100, log=None):
    queue, done, dropped, free = [], [], [], 0
    arrivals = [(i * period, i + 1) for i in range(count)]
    for time, number in arrivals:
        while queue and free <= time:
            done.append(queue.pop(0))
            free += busy
        if not queue and free <= time:
            done.append(number)
            free = time + busy
        else:
            queue.append(number)
            if len(queue) > depth:
                dropped.append(queue.pop(0))  # the oldest waiting one is thrown away
        if log is not None:               # a snapshot, used to draw the figures
            log[time] = (done[-1], list(queue), list(dropped))
    return done + queue                   # what still waits is handled afterwards


for depth in (1, 3, 10):
    got = handled(depth)
    print(f"depth {depth:>2}: handled {len(got):>2} of 20: {got}")
