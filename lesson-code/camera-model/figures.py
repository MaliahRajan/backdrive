import contextlib
import io
import runpy
import sys
from pathlib import Path
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig, Plot

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    view = runpy.run_path(str(here / "02_view.py"))
    floor = runpy.run_path(str(here / "03_floor.py"))
f_px = view["f"]

# Walk: the pinhole, side view. Pinhole at x = 200, image plane drawn in front of it.
O, ref = (110, 150), None
for i, note in enumerate(["light from the ball passes through one small hole",
                          "picture the screen in front of the hole, at distance f",
                          "the small and large triangles have the same shape",
                          "twice as far, half as high on the screen"], 1):
    f = Fig(640, 300)
    f.line(40, 150, 610, 150, "axis")
    f.circle(*O, 5, "fill-ink")
    f.text(110, 176, "pinhole", "dim")
    ball = (390, 70)
    f.circle(*ball, 10, "soft")
    f.text(390, 48, "point: X off the axis, Z away", "dim")
    f.line(*O, *ball, "accent")
    if i >= 2:
        f.line(200, 40, 200, 250, "line")
        f.text(200, 268, "screen at f", "dim")
        hit = 150 - 80 * 90 / 280
        f.circle(200, hit, 4, "fill-accent")
    if i >= 3:
        f.line(390, 80, 390, 150, "line dash")
        f.text(398, 118, "X", "t-accent", "start")
        f.line(200, 150, 200, 150 - 80 * 90 / 280, "second")
        f.text(208, 143, "x", "t-second", "start")
    if i == 4:
        far = (600, 70)
        f.circle(*far, 10, "box")
        f.line(*O, *far, "line dash")
        f.circle(200, 150 - 80 * 90 / 490, 4, "fill-ink")
    f.text(320, 292, note, "t-accent")
    f.save(f"camera-model/pinhole-{i}")

# Size against distance
p = Plot((0.2, 2.0), (0, 180), "distance Z (m)", "width of a 7 cm ball (pixels)", xticks=6, yticks=4)
p.series([(z, f_px * 0.07 / z) for z in np.linspace(0.2, 2.0, 100)])
for z in (0.25, 0.5, 1.0, 2.0):
    p.circle(p.X(z), p.Y(f_px * 0.07 / z), 4, "fill-accent")
p.label(0.55, 80, "70 px at 0.5 m")
p.label(1.05, 48, "35 px at 1 m")
p.save("camera-model/size")

# Walk: point to pixel
for i, (title, value, note) in enumerate([("the point, in metres", "(X, Y, Z) = (0.2, 0.1, 2.0)", "in the camera's own frame"),
                                         ("divide by Z", "(0.10, 0.05)", "per metre forward"),
                                         ("multiply by f = 500", "(50, 25)", "pixels from the centre"),
                                         ("add (cx, cy)", "(370, 265)", "from the top left corner")], 1):
    f = Fig(640, 290)
    f.rect(40, 30, 320, 240, "box", 0)
    f.text(40, 22, "(0, 0)", "dim", "start")
    f.text(360, 22, "640 x 480", "dim", "end")
    f.circle(200, 150, 3, "fill-ink")
    f.text(200, 172, "(320, 240)", "dim")
    if i >= 3:
        f.arrow(200, 150, 225, 150, "second")
        f.arrow(225, 150, 225, 162.5, "second")
    if i == 4:
        f.circle(225, 162.5, 5, "fill-accent")
        f.text(240, 167, "(370, 265)", "t-accent", "start")
    f.text(380, 110, title, "", "start")
    f.text(380, 140, value, "t-accent", "start")
    f.text(380, 170, note, "dim", "start")
    f.save(f"camera-model/steps-{i}")

# Field of view, seen from above
f = Fig(640, 300)
apex = (320, 260)
half = np.arctan(320 / f_px)
for s in (-1, 1):
    f.line(*apex, apex[0] + s * 230 * np.tan(half), 30, "accent")
f.line(apex[0] - 320 * 0.3, 260 - 500 * 0.3, apex[0] + 320 * 0.3, 260 - 500 * 0.3, "line")
f.line(320, 260, 320, 110, "line dash")
f.circle(*apex, 5, "fill-ink")
f.text(328, 205, "f = 500", "t-accent", "start")
f.text(320, 100, "screen: 640 pixels wide", "dim")
f.text(320, 290, f"field of view = 2 x atan(320 / 500) = {view['fov']:.1f} degrees", "t-accent")
f.save("camera-model/fov")

# Walk: from the floor to the picture and back (side view)
ground, camx, camy = 240, 90, 120
ball_x = 500
for i, note in enumerate(["world frame: x along the floor, z up",
                          "camera frame: z along the view, y down the picture",
                          "forwards: the floor point lands on a pixel",
                          "backwards: follow the line of sight to the floor"], 1):
    f = Fig(640, 300)
    f.line(40, ground, 610, ground, "line")
    f.rect(camx - 30, camy - 16, 40, 32, "soft", 4)
    f.text(camx, camy - 28, "camera", "dim")
    f.arrow(camx, ground, camx + 60, ground, "axis")
    f.arrow(camx, ground, camx, ground - 60, "axis")
    f.text(camx + 66, ground + 18, "x", "dim")
    f.text(camx - 12, ground - 48, "z", "dim")
    f.circle(ball_x, ground - 6, 6, "soft")
    f.text(ball_x, ground + 20, "point on the floor", "dim")
    a = np.radians(20)
    if i >= 2:
        f.arrow(camx + 10, camy, camx + 10 + 80 * np.cos(a), camy + 80 * np.sin(a), "second")
        f.text(camx + 100, camy + 16, "z", "t-second", "start")
        f.arrow(camx + 10, camy, camx + 10 - 50 * np.sin(a), camy + 50 * np.cos(a), "second")
        f.text(camx - 22, camy + 50, "y", "t-second", "start")
    if i == 3:
        f.arrow(ball_x, ground - 8, camx + 14, camy + 2, "accent")
    if i == 4:
        f.arrow(camx + 14, camy + 2, ball_x - 6, ground - 6, "accent")
        f.text(330, 150, "stop where the height is zero", "t-accent")
    f.text(320, 290, note, "t-accent")
    f.save(f"camera-model/floor-{i}")

# In front and behind
f = Fig(640, 260)
apex = (320, 130)
f.line(40, 130, 600, 130, "axis")
f.circle(*apex, 5, "fill-ink")
f.line(400, 50, 400, 210, "line")
f.text(400, 232, "screen", "dim")
front, back = (520, 90), (120, 170)
f.line(*apex, *front, "accent")
f.line(*apex, *back, "second")
f.circle(*front, 8, "soft")
f.circle(*back, 8, "box")
f.circle(400, 114, 5, "fill-accent")
f.text(520, 70, "in front: Z = +1", "t-accent")
f.text(120, 196, "behind: Z = -1", "t-second")
f.text(320, 30, "both lie on one straight line through the pinhole", "dim")
f.save("camera-model/behind")
