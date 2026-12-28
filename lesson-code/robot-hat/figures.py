import contextlib
import importlib.util
import io
import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

spec = importlib.util.spec_from_file_location("pins", Path(__file__).parent / "02_pins.py")
pins = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(pins)

S = "robot-hat"

# what sits around the board
f = Fig(640, 290)
f.box(245, 105, 150, 70, "Robot HAT", "one add-on board", "soft")
for x, y, t, sub in [(20, 30, "battery", "motor connector"), (470, 30, "computer", "Raspberry Pi"),
                     (20, 210, "servo chain", "one data wire"), (245, 220, "motion sensor", "I²C"), (470, 210, "sound", "I²S")]:
    f.box(x, y, 150, 56, t, sub)
f.arrow(170, 62, 245, 118, "accent")
f.arrow(395, 118, 470, 62, "accent")
f.line(245, 160, 170, 228)
f.line(320, 175, 320, 220)
f.line(395, 160, 470, 228)
f.text(320, 40, "blue arrows carry power", "dim")
f.save(f"{S}/system")

# power path
for step in range(1, 5):
    f = Fig(640, 230)
    f.box(20, 40, 120, 56, "supply", "5 to 6 V", "soft" if step == 1 else "box")
    f.box(250, 40, 130, 56, "regulator", "makes 5 V", "soft" if step == 2 else "box")
    f.box(490, 40, 130, 56, "Raspberry Pi", "makes 3.3 V", "soft" if step == 3 else "box")
    f.box(250, 150, 130, 56, "servos", "3.7 to 6 V", "soft" if step == 4 else "box")
    f.line(140, 68, 250, 68, "accent")
    if step >= 2:
        f.line(380, 68, 490, 68, "accent")
        f.text(435, 58, "5 V", "t-accent")
    if step >= 3:
        f.path([(555, 96), (555, 125), (460, 125)], "line dash")
        f.text(455, 129, "3.3 V to the chips", "dim", "end")
    if step >= 4:
        f.path([(195, 68), (195, 178), (250, 178)], "second")
        f.text(120, 182, "supply voltage", "t-second")
    f.save(f"{S}/power-{step}")

# ground offset
R, I = 0.05, 3.0
for step in range(1, 5):
    f = Fig(640, 250)
    f.box(30, 40, 150, 70, "computer", "")
    f.box(460, 40, 150, 70, "sensor board", "")
    f.line(180, 60, 460, 60, "accent")
    f.text(320, 50, "signal", "t-accent")
    thin = step >= 2
    f.line(180, 95, 460, 95, "second" if step >= 3 else "line")
    f.text(320, 116, "ground wire" + (f", {R} Ω" if thin else ""), "dim")
    if step >= 3:
        f.box(460, 170, 150, 50, "motors", "")
        f.path([(535, 170), (535, 135), (440, 135), (440, 95)], "second")
        f.path([(440, 95), (200, 95), (200, 180)], "second")
        f.box(150, 180, 100, 45, "battery", "")
        f.text(360, 154, f"motor current, {I:g} A, returns this way", "t-second")
    if step == 4:
        f.text(320, 28, f"the two grounds now differ by {I:g} × {R} = {I * R:.2f} V", "t-second")
    f.save(f"{S}/ground-{step}")

# header pins
groups = [("I²C sensors and audio", [2, 3]), ("servo serial port", [14, 15]),
          ("audio samples", [18, 19, 20, 21]), ("sockets and signals", [0, 1, 4, 5, 6, 8, 9, 10, 11, 22])]
for step, (name, group) in enumerate(groups, 1):
    f = Fig(640, 190)
    before = [n for _, g in groups[: step - 1] for n in g]
    for n in range(28):
        x, y = 26 + (n % 14) * 43, 40 + (n // 14) * 60
        f.rect(x, y, 38, 38, "soft" if n in group else "box", 4)
        f.text(x + 19, y + 24, n, "" if n in group or n in before else "dim")
        if n in before or n in group:
            f.circle(x + 19, y + 46, 3, "fill-accent" if n in group else "fill-ink")
    assert all(n in pins.USED for n in group)
    f.text(320, 22, f"GPIO numbers. shaded now: {name}", "dim")
    f.text(320, 176, "a dot marks a pin that is taken", "dim")
    f.save(f"{S}/pins-{step}")

# bring-up order
f = Fig(640, 130)
items = [("meter check", "power off"), ("power", "no servos"), ("sensor", "I²C"), ("one servo", "serial"), ("audio", "I²S")]
for i, (t, sub) in enumerate(items):
    x = 10 + i * 127
    f.box(x, 35, 108, 56, t, sub, "soft" if i == 0 else "box")
    if i:
        f.arrow(x - 18, 63, x - 2, 63, head=5)
f.text(320, 120, "pass each step before starting the next", "dim")
f.save(f"{S}/order")
