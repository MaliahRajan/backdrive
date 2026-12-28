import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain


def led_circuit(f, level, lit):
    f.box(20, 40, 150, 70, "pin", level, "soft" if level.startswith("high") else "box")
    f.line(170, 60, 250, 60); f.box(250, 44, 110, 32, "resistor")
    f.line(360, 60, 440, 60); f.circle(465, 60, 25, "soft" if lit else "box"); f.text(465, 64, "LED")
    f.path([(490, 60), (580, 60), (580, 140)], "line")
    f.path([(95, 110), (95, 140), (580, 140)], "line")
    f.text(338, 132, "ground", "dim")

for i, (level, lit, words) in enumerate([
    ("low: 0 V", False, "the pin and ground are both at 0 V, so nothing flows"),
    ("high: 3.3 V", True, "the pin is at 3.3 V: current flows round the loop"),
    ("high: 3.3 V", True, "the resistor takes 1.3 V of it and so sets the current"),
    ("low: 0 V", False, "write low again and the light goes out"),
], 1):
    f = Fig(640, 190)
    led_circuit(f, level, lit)
    f.text(320, 176, words, "dim")
    f.save(f"gpio-pwm/pin-{i}")

# Button with a pull-up resistor
for i, (closed, pulled, level, words) in enumerate([
    (False, False, "?", "switch open and nothing else: the pin is connected to nothing"),
    (False, True, "high", "add a resistor to 3.3 V: the open pin now reads high"),
    (True, True, "low", "press: the switch ties the pin to ground, so it reads low"),
    (False, True, "high", "release: the resistor pulls it back up"),
], 1):
    f = Fig(640, 250)
    f.text(250, 24, "3.3 V")
    if pulled:
        f.line(250, 32, 250, 56); f.box(195, 56, 110, 36, "resistor"); f.line(250, 92, 250, 120)
    f.line(250, 120, 420, 120); f.circle(250, 120, 4, "fill-ink")
    f.box(420, 92, 170, 56, "input pin", f"reads {level}", "soft")
    f.line(250, 120, 250, 150)
    if closed:
        f.line(250, 150, 250, 190, "accent")
    else:
        f.line(250, 190, 222, 156)
    f.text(196, 178, "switch")
    f.line(250, 190, 250, 204); f.line(228, 204, 272, 204); f.text(310, 208, "ground", "dim")
    f.text(320, 240, words, "dim")
    f.save(f"gpio-pwm/pull-{i}")

def wave(f, duty, y0=130, h=90, periods=4, x0=60, w=520):
    pts = [(x0, y0)]
    for k in range(periods):
        a = x0 + k * w / periods
        b = a + w / periods * duty
        if duty > 0:
            pts += [(a, y0), (a, y0 - h), (b, y0 - h), (b, y0)]
    pts.append((x0 + w, y0))
    f.path(pts, "accent")
    f.line(x0, y0 - h * duty, x0 + w, y0 - h * duty, "line dash")
    f.text(x0 - 8, y0 - h + 4, "3.3 V", "dim", "end"); f.text(x0 - 8, y0 + 4, "0 V", "dim", "end")

for i, duty in enumerate((0.1, 0.25, 0.5, 0.9), 1):
    f = Fig(640, 180)
    wave(f, duty)
    f.text(320, 166, f"on {duty:.0%} of each period: average {3.3 * duty:.2f} V (dashed)", "dim")
    f.save(f"gpio-pwm/duty-{i}")

p = Plot((0, 100), (0, 4), "duty cycle (%)", "average voltage (V)", xticks=4, yticks=4)
p.series([(0, 0), (100, 3.3)])
for d in (25, 50, 75):
    p.circle(p.X(d), p.Y(3.3 * d / 100), 4, "fill-ink")
p.save("gpio-pwm/average")

p = Plot((0, 600), (0, 60), "resistor (ohms)", "current (mA)", xticks=6, yticks=6)
p.series([(r, 1.3 / (r + 25) * 1000) for r in range(0, 601, 10)])
p.hline(16)
p.label(600, 18, "16 mA pin limit", "dim", "end")
p.save("gpio-pwm/led-current")

f = Fig(640, 190)
f.box(20, 30, 150, 56, "pin", "PWM, a few mA", "soft")
f.box(240, 30, 160, 56, "motor driver", "a fast switch")
f.box(470, 30, 150, 56, "motor", "large current")
f.arrow(170, 58, 240, 58); f.arrow(400, 58, 470, 58)
f.box(240, 120, 160, 50, "battery")
f.arrow(320, 120, 320, 86)
f.text(205, 48, "signal", "dim"); f.text(435, 48, "power", "dim")
f.save("gpio-pwm/driver")
