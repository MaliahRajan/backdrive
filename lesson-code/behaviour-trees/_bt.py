"""A very small behaviour tree and the delivery robot it runs."""
SUCCESS, FAILURE, RUNNING = "SUCCESS", "FAILURE", "RUNNING"


class World:
    def __init__(self):
        self.distance = 0      # metres driven towards the goal, 5 means arrived
        self.low = False       # battery low
        self.blocked = False   # something in the way
        self.weak = 0          # ticks driven on a low battery
        self.flat = False      # the battery ran out


class Leaf:
    def __init__(self, name, work):
        self.name, self.work = name, work

    def tick(self, world, log):
        status = self.work(world, self)
        log.append(f"{self.name} {status}")
        return status

    def halt(self):
        self.count = 0


class Composite:
    """A sequence goes on while children succeed; a fallback goes on while they fail."""

    def __init__(self, kind, children, reactive=False):
        self.go_on = SUCCESS if kind == "sequence" else FAILURE
        self.children, self.reactive, self.current = children, reactive, 0

    def tick(self, world, log):
        start = 0 if self.reactive else self.current
        for i in range(start, len(self.children)):
            status = self.children[i].tick(world, log)
            if status != self.go_on:
                if self.reactive:  # stop anything later that was still running
                    for later in self.children[i + 1:]:
                        later.halt()
                if status == RUNNING:
                    self.current = i
                else:
                    self.halt()
                return status
        self.halt()
        return self.go_on

    def halt(self):
        self.current = 0
        for child in self.children:
            child.halt()


def drive(world, leaf):
    if world.distance >= 5:
        return SUCCESS
    if world.blocked or world.flat:
        return FAILURE
    world.distance += 1
    if world.low:
        world.weak += 1
        world.flat = world.weak >= 2
    return SUCCESS if world.distance >= 5 else RUNNING


def timed(ticks, finish):
    """An action that takes several ticks."""
    def work(world, leaf):
        if world.flat:
            return FAILURE
        leaf.count += 1
        if leaf.count < ticks:
            return RUNNING
        leaf.count = 0
        finish(world)
        return SUCCESS
    return work


def leaf(name, work):
    node = Leaf(name, work)
    node.count = 0
    return node


def build(battery_first=True, reactive=True, recover=True):
    def charged(world):
        world.low, world.weak = False, 0

    def cleared(world):
        world.blocked = False

    battery = Composite("sequence", [leaf("battery low?", lambda w, s: SUCCESS if w.low else FAILURE),
                                     leaf("dock", timed(3, charged))])
    deliver = leaf("drive", drive)
    if recover:
        deliver = Composite("fallback", [leaf("drive", drive),
                                         Composite("sequence", [leaf("clear the way", timed(2, cleared)),
                                                                leaf("drive", drive)])])
    children = [battery, deliver] if battery_first else [deliver, battery]
    return Composite("fallback", children, reactive)


def run(tree, events):
    """events: 'T' one tick, 'B' the battery drops low, 'X' something blocks the way."""
    world, lines, result = World(), [], None
    for e in events:
        if e == "B":
            world.low = True
        elif e == "X":
            world.blocked = True
        else:
            log = []
            result = tree.tick(world, log)
            lines.append((", ".join(log), result))
    return world, lines, result
