import math, sys
from importlib import import_module
from pathlib import Path
import numpy as np
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

eig, fb, disc = import_module("02_eigen"), import_module("03_feedback"), import_module("05_discrete")

# 1: the state feedback loop
f = Fig(640, 220)
f.box(40, 60, 150, 56, "arm", "x' = Ax + Bu", "soft")
f.box(440, 60, 160, 56, "sensors", "angle and speed")
f.box(240, 150, 150, 52, "gain", "u = −Kx")
f.arrow(190, 88, 440, 88); f.text(315, 76, "what the arm is doing", "dim")
f.path([(520, 116), (520, 176)], "line"); f.arrow(520, 176, 390, 176); f.text(455, 166, "state x", "dim")
f.path([(240, 176), (115, 176)], "line"); f.arrow(115, 176, 115, 116); f.text(177, 166, "torque u", "dim")
f.text(320, 30, "two numbers go round the loop, one torque comes back", "dim")
f.save("state-space/loop")

# 2: the hanging arm in the state plane
def run(gravity, x, seconds, dt=0.001):
    A, x, out = eig.system(gravity), np.array(x, float), []
    for i in range(int(seconds / dt)):
        out.append((math.degrees(x[0]), x[1]))
        x = x + A @ x * dt
    return out

p = Plot((-40, 40), (-4, 4), "angle from hanging (degrees)", "speed (rad/s)", xticks=4)
path = run(-1, [math.radians(30), 0.0], 3.5)
p.series(path[::15])
p.circle(p.X(30), p.Y(0), 5, "fill-accent"); p.label(31.5, 0.3, "start")
p.circle(p.X(0), p.Y(0), 4, "soft"); p.label(-38, -3.6, "each point is one state", "dim")
p.save("state-space/spiral")

# 3: eigenvalues on the complex plane
p = Plot((-10, 8), (-10, 10), "real part (1/s): decay or growth", "imaginary part: swinging", h=330, xticks=9, yticks=4)
p.line(p.X(0), p.t + 18, p.X(0), p.b, "line dash")
for g, cls, style in [(0, "box", "dim"), (-1, "fill-accent", "t-accent"), (1, "soft", "t-second")]:
    for v in np.linalg.eigvals(eig.system(g)):
        p.circle(p.X(v.real), p.Y(v.imag), 7, cls)
p.label(-1.6, 6.9, "hanging", "t-accent", "end"); p.label(-1.6, -7.2, "hanging", "t-accent", "end")
p.label(-8.36, 1.2, "upright", "t-second", "middle"); p.label(5.86, 1.2, "upright", "t-second", "middle")
p.label(-2.5, -1.8, "flat", "dim", "middle"); p.label(-0.3, 1.2, "flat", "dim", "end")
p.label(4, 7.5, "grows", "t-second", "middle"); p.label(-6, 4, "decays", "", "middle")
p.save("state-space/plane")

# 4: direction field of the upright arm
p = Plot((-20, 20), (-2, 2), "angle from upright (degrees)", "speed (rad/s)", h=340, xticks=4)
A = eig.system(1)
for d in [-16, -12, -8, -4, 0, 4, 8, 12, 16]:
    for w in [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5]:
        dx = A @ [math.radians(d), w]
        ux, uy = p.X(d + math.degrees(dx[0])) - p.X(d), p.Y(w + dx[1]) - p.Y(w)
        n = math.hypot(ux, uy)
        x, y, ux, uy = p.X(d), p.Y(w), ux / n * 11, uy / n * 11
        p.arrow(x - ux, y - uy, x + ux, y + uy, "line", 5)
for v, cls in [(max(np.linalg.eigvals(A).real), "second"), (min(np.linalg.eigvals(A).real), "accent")]:
    end = min(math.radians(20), 1.8 / abs(v))
    p.series([(-math.degrees(end), -end * v), (math.degrees(end), end * v)], cls)
p.label(12.5, 1.78, "leaves", "t-second"); p.label(-11, 1.83, "comes in")
p.save("state-space/field")

# 5: three choices of poles
def trace(K, seconds=1.0, dt=0.0001):
    angle, speed, out = math.radians(10), 0.0, []
    for i in range(int(seconds / dt)):
        if i % 100 == 0:
            out.append((i * dt, math.degrees(angle)))
        u = -(K[0, 0] * angle + K[0, 1] * speed)
        speed += (fb.HOLD * math.sin(angle) - fb.b * speed + u) / fb.J * dt
        angle += speed * dt
    return out

p = Plot((0, 1), (0, 12), "time (s)", "angle from upright (degrees)", xticks=5, yticks=4)
for pole, cls in [(5, "line"), (10, "accent"), (20, "second")]:
    p.series(trace(fb.gain(-pole, -pole)), cls)
p.label(0.72, 10.5, "poles −5", "dim"); p.label(0.72, 9.2, "poles −10"); p.label(0.72, 7.9, "poles −20", "t-second")
p.save("state-space/responses")

# 6: sampled eigenvalues and the unit circle
f = Fig(640, 360)
cx, cy, s = 250, 180, 110
f.circle(cx, cy, s, "soft")
f.line(cx - 180, cy, cx + 180, cy, "axis"); f.line(cx, 20, cx, 340, "axis")
f.text(cx + 8, cy - s - 8, "size 1", "dim", "start")
f.text(cx + 56, cy + 70, "inside: stable", "dim")
for T, cls, r in [(0.01, "box", 5), (0.04, "fill-accent", 6), (0.06, "soft", 8)]:
    Ad, Bd = disc.discretise(T)
    for z in np.linalg.eigvals(Ad - Bd @ disc.K):
        f.circle(cx + z.real * s, cy - z.imag * s, r, cls)
        print(f"T={T}: z={z:.3f}")
f.circle(470, 100, 5, "box"); f.text(486, 104, "T = 10 ms", "", "start")
f.circle(470, 130, 6, "fill-accent"); f.text(486, 134, "T = 40 ms", "", "start")
f.circle(470, 160, 8, "soft"); f.text(486, 164, "T = 60 ms", "", "start")
f.save("state-space/unit-circle")

# Walk, part 1: follow x' in small steps
st = import_module("01_state")
U, STEP = 0.5, 0.02
points = [np.array([0.2, 1.0])]
for _ in range(4):
    points.append(points[-1] + st.rate(points[-1], U) * STEP)
r0 = st.rate(points[0], U)
for k in range(1, 5):
    p = Plot((0.18, 0.34), (0, 4), "angle (rad)", "speed (rad/s)", xticks=4)
    at = lambda q: (p.X(q[0]), p.Y(q[1]))
    p.label(0.337, 0.25, f"torque {U} N·m", "dim", "end")
    shown = [1, 1, 2, 5][k - 1]
    for a, b in zip(points[:shown], points[1:shown]):
        p.arrow(*at(a), *at(b), "accent", 7)
    for q in points[:shown]:
        p.circle(*at(q), 5, "fill-accent")
    p.label(0.196, 0.6, "start (0.2, 1.0)")
    if k == 2:
        (x, y), end = at(points[0]), at(points[0] + r0 * STEP)
        p.arrow(x, y, end[0], y, "second", 6); p.arrow(end[0], y, *end, "second", 6)
        p.label(0.224, 1.15, f"angle' = {r0[0]:.1f} rad/s", "t-second")
        p.label(0.224, 1.5, f"speed' = {r0[1]:.1f} rad/s²", "t-second")
    if k == 3:
        p.label(points[1][0] + 0.004, points[1][1] - 0.05, f"after {STEP * 1000:.0f} ms: ({points[1][0]:.3f}, {points[1][1]:.2f})")
    if k == 4:
        p.label(points[-1][0] - 0.004, points[-1][1] + 0.1, f"after {4 * STEP * 1000:.0f} ms", "t-accent", "end")
    p.save(f"state-space/steps-{k}")

# Walk, part 2: a state split into the two patterns of the upright arm
lam_in, lam_out = sorted(np.linalg.eigvals(eig.system(1)).real)
start = np.array([math.radians(10), -1.0])
out0 = (start[1] - lam_in * start[0]) / (lam_out - lam_in)   # angle carried by each pattern
in0 = start[0] - out0
for k, t in enumerate([0.0, 0.0, 0.1, 0.4], 1):
    a, c = out0 * math.exp(lam_out * t), in0 * math.exp(lam_in * t)
    p = Plot((-10, 30), (-2, 3), "angle from upright (deg)", "speed (rad/s)", h=340, xticks=4, yticks=5)
    for lam, cls in [(lam_out, "line dash"), (lam_in, "line dash")]:
        ends = [max(-10, -2 / abs(lam) * 180 / math.pi), min(30, (3 if lam > 0 else 2) / abs(lam) * 180 / math.pi)]
        p.series([(d, lam * math.radians(d)) for d in ends], cls)
    p.label(24, 2.75, "leaves", "dim"); p.label(-9.5, 1.65, "comes in", "dim")
    xy = (math.degrees(a + c), a * lam_out + c * lam_in)
    if k >= 2:
        for part, lam, cls in [(a, lam_out, "second"), (c, lam_in, "accent")]:
            p.arrow(p.X(0), p.Y(0), p.X(math.degrees(part)), p.Y(part * lam), cls, 6)
        p.label(29.5, -1.2, f"leaving part {math.degrees(a):.1f} deg", "t-second", "end")
        p.label(29.5, -1.6, f"incoming part {math.degrees(c):.1f} deg", "t-accent", "end")
    p.circle(p.X(xy[0]), p.Y(xy[1]), 6, "fill-ink")
    p.label(29.5, -0.8, f"t = {t:g} s: {xy[0]:.1f} deg, {xy[1]:+.2f} rad/s", "", "end")
    p.save(f"state-space/patterns-{k}")

# Walk, part 4: read, hold, read again
def held(T, seconds):
    """The linearised arm with torque held for T: (curve, samples, torques)."""
    x, curve, samples, torques = np.array([math.radians(10), 0.0]), [], [], []
    for n in range(round(seconds / T)):
        u = float(-(disc.K @ x)[0])
        samples.append((n * T, math.degrees(x[0]))); torques.append((n * T, u))
        for j in range(21):
            Ad, Bd = disc.discretise(T * j / 20)
            nxt = Ad @ x + Bd[:, 0] * u
            curve.append((n * T + T * j / 20, math.degrees(nxt[0])))
        x = nxt
    return curve, samples, torques

for k, (T, count) in enumerate([(0.04, 0), (0.04, 1), (0.04, 9), (0.06, 6)], 1):
    curve, samples, torques = held(T, 0.36)
    f = Fig(640, 378)
    X = lambda t: 60 + t / 0.36 * 560
    A_ = lambda d: 110 - d * 3
    Q = lambda u: 275 - u * 9
    f.text(60, 18, "angle (deg)", "dim", "start"); f.text(60, 190, "torque (N·m)", "dim", "start")
    for d in (-20, 0, 20):
        f.line(60, A_(d), 620, A_(d), "axis"); f.text(52, A_(d) + 4, d, "dim", "end")
    for u in (-8, 0, 8):
        f.line(60, Q(u), 620, Q(u), "axis"); f.text(52, Q(u) + 4, u, "dim", "end")
    for t in (0, 0.12, 0.24, 0.36):
        f.text(X(t), 370, f"{t:g} s", "dim")
    f.text(620, 18, f"loop period {T * 1000:.0f} ms", "t-accent", "end")
    n = max(count, 1)
    for i, (t, d) in enumerate(samples[:n]):
        u = torques[i][1]
        if count:
            f.line(X(t), Q(u), X(t + T), Q(u), "second")
            if i + 1 < count:
                f.line(X(t + T), Q(u), X(t + T), Q(torques[i + 1][1]), "second")
    if count:
        f.path([(X(t), A_(max(-28, min(28, d)))) for t, d in curve[:count * 21]], "accent")
    for t, d in samples[:n]:
        f.circle(X(t), A_(d), 4, "fill-accent")
    if k == 1:
        f.text(X(0) + 10, A_(samples[0][1]) - 8, f"read {samples[0][1]:.0f} deg", "t-accent", "start")
        f.circle(X(0), Q(torques[0][1]), 5, "soft")
        f.text(X(0) + 10, Q(torques[0][1]) + 4, f"compute u = {torques[0][1]:.2f} N·m", "t-second", "start")
    if k == 2:
        f.text(X(T) + 10, A_(samples[0][1]) - 8, "the arm moves under one held torque", "", "start")
    f.save(f"state-space/hold-{k}")
    print("hold", k, [round(d, 1) for _, d in samples[:max(count, 2)]], [round(u, 2) for _, u in torques[:max(count, 2)]])

# The same photo, three futures: flat arms at 30 degrees with three speeds, and one second later
import math as _m
_s = __import__("importlib").import_module("01_state")


def _after(speed):
    a, w = _m.radians(30), speed
    for _ in range(10000):
        a, w = a + w * 1e-4, w + (-2.5 * w) * 1e-4
    return _m.degrees(a)


f = Fig(640, 260)
for i, (speed, name) in enumerate([(0.0, "at rest"), (2.0, "turning up, 2 rad/s"), (-2.0, "turning down, 2 rad/s")]):
    x, y = 40 + i * 215, 165
    end = _after(speed)
    f.line(x, y, x + 140, y, "line dash")
    f.rect(x - 20, y + 8, 40, 46, "soft", 6)
    for deg_, cls in [(30, "line dash"), (end, "accent")]:
        ex, ey = x + 120 * _m.cos(_m.radians(deg_)), y - 120 * _m.sin(_m.radians(deg_))
        f.line(x, y, ex, ey, cls)
        f.circle(ex, ey, 11, "fill-accent" if cls == "accent" else "box")
    f.circle(x, y, 8, "box")
    f.text(x + 70, 22, name)
    f.text(x + 70, 248, f"1 s later: {end:.0f} deg", "dim")
f.save("state-space/arms")
