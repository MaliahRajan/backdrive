import contextlib, io, runpy, sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot


def program(name):
    with contextlib.redirect_stdout(io.StringIO()):
        return runpy.run_path(str(HERE / name))


def beam(f, droop, force=True):
    f.rect(40, 40, 30, 120, "soft", 2)
    pts = [(70 + x * 4, 90 + droop * (x / 100) ** 2) for x in range(101)]
    f.path(pts, "line")
    f.path([(x, y + 18) for x, y in pts], "line")
    f.line(470, 90 + droop, 470, 108 + droop)
    f.path([(x, y - 4) for x, y in pts[4:26]], "second")
    f.text(130, 68, "gauge", "t-second")
    if force:
        f.arrow(455, 30, 455, 86 + droop, "accent")
        f.text(470, 46, "force", "t-accent", "start")


for i, (droop, words, force) in enumerate([(0, "A strip of metal, held at one end. The gauge is glued on top.", False),
                                            (24, "Push down: the top surface stretches, and the gauge with it.", True),
                                            (48, "Push harder: it bends more and stretches more. The bend is exaggerated.", True)], 1):
    f = Fig(640, 210)
    beam(f, droop, force)
    f.text(320, 198, words, "dim")
    f.save(f"force-touch/gauge-{i}")

f = Fig(640, 280)
top, left, right, bottom = (320, 40), (200, 130), (440, 130), (320, 220)
for a, b, name, cls, tx, ty, anchor in [(top, left, "fixed R1", "line", 250, 74, "end"), (left, bottom, "gauge", "second", 250, 194, "end"),
                                        (top, right, "fixed R2", "line", 390, 74, "start"), (right, bottom, "fixed R3", "line", 390, 194, "start")]:
    f.line(*a, *b, cls)
    f.text(tx, ty, name, "t-second" if cls == "second" else "dim", anchor)
for p in (top, left, right, bottom):
    f.circle(p[0], p[1], 5, "fill-ink")
f.line(200, 130, 280, 130, "accent"); f.line(360, 130, 440, 130, "accent")
f.text(320, 135, "output", "t-accent")
f.text(320, 24, "supply +", "dim"); f.text(320, 244, "supply 0 V", "dim")
f.text(320, 270, "Balanced, the two middle points have the same voltage.", "dim")
f.save("force-touch/bridge")

cal = program("01_calibrate.py")
f = Plot((0, 80000), (0, 8), "raw counts", "newtons", xticks=4, yticks=4)
f.series([(c, (c - cal["tare"]) * cal["scale"]) for c in (cal["tare"], 76000)])
for c, n in [(cal["tare"], 0), (cal["mean"](cal["with_mass"]), cal["force"])]:
    f.circle(f.X(c), f.Y(n), 5, "fill-ink")
f.circle(f.X(cal["mean"](cal["unknown"])), f.Y(cal["weight"]), 5, "fill-accent")
f.label(15000, 0.3, "empty: the tare", "dim")
f.label(52000, 4.6, "0.5 kg", "dim")
f.label(36000, 2.6, "unknown", "t-accent")
f.save("force-touch/calibrate")

f = Fig(640, 230)
for x, w, area, pressure in [(70, 160, "10 cm²", "5 kPa"), (400, 24, "0.1 cm²", "500 kPa")]:
    cx = x + 80
    f.arrow(cx, 30, cx, 96, "accent")
    f.text(cx + 12, 56, "5 N", "t-accent", "start")
    f.rect(cx - w / 2, 100, w, 26, "soft", 3)
    f.line(cx - 110, 128, cx + 110, 128)
    f.text(cx, 156, f"area {area}")
    f.text(cx, 178, f"pressure {pressure}")
f.text(320, 214, "The same force; a hundredth of the area gives a hundred times the pressure.", "dim")
f.save("force-touch/pressure")

con = program("03_contact.py")
force, detect = con["force"], con["detect"]
for i, (threshold, window, words) in enumerate([(None, 1, "The raw force: noise, two knocks from the motors, then a touch at 1 s."),
                                                (0.5, 1, "A low threshold: the first knock sets it off."),
                                                (2.5, 1, "A high threshold: the touch never reaches it."),
                                                (0.6, 5, "Average 5 readings: knocks shrink, so a low threshold is safe.")], 1):
    f = Plot((0, 2), (-0.5, 3), "seconds", "newtons", xticks=4, yticks=7)
    smooth = [sum(force[max(0, k - window + 1):k + 1]) / len(force[max(0, k - window + 1):k + 1]) for k in range(200)]
    f.series([(k / 100, v) for k, v in enumerate(smooth)])
    if threshold:
        f.hline(threshold, "second")
        at = detect(force, threshold, window)
        if at is not None:
            f.circle(f.X(at / 100), f.Y(threshold), 6, "fill-ink")
    f.label(0.55, 2.7, ["no threshold yet", "false alarm", "missed", f"noticed after {(detect(force, 0.6, 5) - 100) * 10} ms"][i - 1], "dim")
    f.save(f"force-touch/contact-{i}")

cur = program("04_current.py")
rows = [("Read the current: 0.50 A above free motion", "0.50 A"), ("Multiply by the torque constant: 0.36 N·m per amp", "0.180 N·m"),
        ("Divide by the lever arm: 0.10 m", "1.80 N"), ("Allow for friction you do not know: ±0.06 N·m", "1.20 to 2.40 N")]
for i in range(1, 5):
    f = Fig(640, 220)
    for k, (words, value) in enumerate(rows[:i]):
        y = 14 + k * 50
        f.rect(20, y, 600, 40, "soft" if k == i - 1 else "box", 6)
        f.text(36, y + 25, words, "", "start")
        f.text(604, y + 25, value, "t-accent", "end")
    f.save(f"force-touch/current-{i}")
