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
p.label(0.72, 10.5, "poles −5, grey", "dim"); p.label(0.72, 9.2, "poles −10"); p.label(0.72, 7.9, "poles −20", "t-second")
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
