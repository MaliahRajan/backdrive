import sys
from importlib import import_module
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
from svg import Fig, chain

s = import_module("_scene")
r = import_module("02_rrt")
t = import_module("03_time")


def X(m): return 270 + m * 640
def Y(m): return 260 - m * 640


def scene(f):
    f.line(60, Y(0), 580, Y(0), "line")
    f.circle(X(s.POST[0]), Y(s.POST[1]), round(s.REACH * 640, 1), "fill-ink")
    f.text(X(s.POST[0]) + 20, Y(s.POST[1]) + 4, "post", "dim", "start")


def arm(f, q, cls):
    pts = [(X(x), Y(y)) for x, y in s.points(q)]
    f.path(pts, cls)
    for x, y in pts:
        f.circle(x, y, 4)


def CX(q1): return 120 + q1 * 2.2
def CY(q2): return 140 - q2 * 0.75


def cspace(f):
    f.rect(CX(0), CY(150), 396, 225, "box", 0)
    for q1 in range(0, 180, 3):                 # hatch each column's runs of collisions
        low = None
        for q2 in range(-150, 156, 5):
            inside = q2 < 150 and s.hit((q1 + 1.5, q2 + 2.5))
            if inside and low is None:
                low = q2
            elif not inside and low is not None:
                f.line(CX(q1 + 1.5), CY(low), CX(q1 + 1.5), CY(q2), "second")
                low = None
    f.text(CX(90), CY(-150) + 22, "shoulder angle, 0 to 180 degrees", "dim")
    f.text(CX(0) - 10, CY(150) + 8, "+150", "dim", "end")
    f.text(CX(0) - 10, CY(0) + 4, "elbow 0", "dim", "end")
    f.text(CX(0) - 10, CY(-150), "−150", "dim", "end")


def dot(f, q, name, dx=8, dy=-6):
    f.circle(CX(q[0]), CY(q[1]), 5)
    f.text(CX(q[0]) + dx, CY(q[1]) + dy, name, "", "start" if dx > 0 else "end")


# Walk: one straight joint move.
a, b = s.START, s.GOAL_A
for i, (share, words) in enumerate([(0, "the start pose"), (0.4, "part of the way: a link is in the post"), (1, "the goal pose is clear")], 1):
    f = Fig(640, 300)
    scene(f)
    q = s.between(a, b, share)
    arm(f, a, "line dash")
    arm(f, q, "second" if s.hit(q) else "accent")
    f.text(320, 290, words, "dim")
    f.save(f"arm-motion-planning/straight-{i}")

# Figure: the two goals reach the same hand point.
f = Fig(640, 290)
scene(f)
arm(f, s.GOAL_A, "accent")
arm(f, s.GOAL_B, "second")
ex, ey = s.points(s.GOAL_A)[1]
f.text(X(ex) + 12, Y(ey) + 4, "goal A", "t-accent", "start")
ex, ey = s.points(s.GOAL_B)[1]
f.text(X(ex) - 4, Y(ey) + 22, "goal B", "t-second", "end")
f.save("arm-motion-planning/goals")

# Figure: joint space.
f = Fig(640, 310)
cspace(f)
dot(f, s.START, "start", 8, 16)
dot(f, s.GOAL_A, "goal A")
dot(f, s.GOAL_B, "goal B", -8)
f.save("arm-motion-planning/cspace")

# Walk: planning in joint space.
route, _ = r.rrt(1)
short = r.shortcut(route)
for i, (pts, words) in enumerate([([s.START, s.GOAL_A], "the straight line crosses the hatched region"),
                                  (route, "the tree finds a zigzag route round it"),
                                  (short, "shortcuts remove the needless corners")], 1):
    f = Fig(640, 310)
    cspace(f)
    f.path([(CX(q[0]), CY(q[1])) for q in pts], "second" if i == 1 else "accent")
    for q in pts:
        f.circle(CX(q[0]), CY(q[1]), 3)
    dot(f, s.START, "start", 8, 16)
    dot(f, s.GOAL_A, "goal A")
    f.text(580, 20, words, "dim", "end")
    f.save(f"arm-motion-planning/plan-{i}")

# Walk: the pieces of MoveIt.
boxes = [("request", "goal"), ("planning scene", "world + arm"), ("planner", "OMPL path"), ("timing", "speed limits"), ("controller", "follows it")]
for i, words in enumerate(["you say where you want to end", "the scene holds the robot, the obstacles and anything held",
                           "a sampling planner looks for a clear path", "the path is given times that respect the limits",
                           "the timed trajectory goes to the arm's controller"]):
    f = Fig(640, 150)
    chain(f, 30, boxes, (i,))
    f.text(320, 130, words, "dim")
    f.save(f"arm-motion-planning/moveit-{i + 1}")

# Figure: speed against time for the two joints.
f = Fig(640, 260)
f.line(60, 200, 600, 200, "line")
f.line(60, 30, 60, 200, "line")
X_t = lambda sec: 60 + sec * 440
# first leg: both joints follow the same share of the leg, so the same shape
T, share_speed, share_accel = t.move((15, 30), (40, 100))
peak = min(share_speed, share_accel * T / 2)
ramp = peak / share_accel
for far, cls in [(70, "second"), (25, "accent")]:
    top = 200 - peak * far * 1.6
    f.path([(X_t(0), 200), (X_t(ramp), top), (X_t(T - ramp), top), (X_t(T), 200)], cls)
f.text(X_t(0.6), 70, "elbow, 70 degrees", "t-second")
f.text(X_t(0.6), 135, "shoulder, 25 degrees", "t-accent")
for sec in (0, 0.5, 1.0):
    f.text(X_t(sec), 218, f"{sec:g} s", "dim")
f.text(68, 24, "joint speed", "dim", "start")
f.save("arm-motion-planning/timing")
