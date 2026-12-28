import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

for i, (computer, motors, words) in enumerate([
    (0, 0, "the pack is connected, nothing is running yet"),
    (5.88, 0, "computer at 1 A: it takes 5.88 W from the pack"),
    (11.76, 0, "computer working hard at 2 A: 11.76 W"),
    (11.76, 11.1, "both motors at 0.5 A: another 11.10 W"),
], 1):
    f = Fig(640, 220)
    f.box(20, 80, 120, 56, "battery", "11.1 V")
    f.box(280, 30, 130, 56, "regulator", "to 5 V"); f.box(480, 30, 130, 56, "computer", f"{computer:.2f} W", "soft" if computer else "box")
    f.box(480, 130, 130, 56, "motors", f"{motors:.2f} W", "soft" if motors else "box")
    f.arrow(140, 92, 278, 58, "accent" if computer else "line"); f.arrow(410, 58, 478, 58, "accent" if computer else "line")
    f.arrow(140, 124, 478, 158, "accent" if motors else "line")
    f.text(80, 164, f"{computer + motors:.2f} W out", "t-accent")
    f.text(320, 212, words, "dim")
    f.save(f"power-batteries/flow-{i}")

f = Fig(640, 190)
f.text(20, 24, "power taken from the battery, to scale", "dim", "start")
for j, (name, w) in enumerate([("waiting", 5.88), ("driving", 22.86), ("motors stalled", 45.06)]):
    y = 46 + j * 44
    f.text(140, y + 17, name, "", "end"); f.rect(152, y, round(w * 8.5, 1), 24, "soft", 2)
    f.text(152 + w * 8.5 + 8, y + 17, f"{w:.2f} W", "", "start")
f.save("power-batteries/loads")

energy, usable = 24.42, 19.54
for i, minutes in enumerate([0, 15, 30, 51.3], 1):
    used = 22.86 * minutes / 60
    left = energy - used
    f = Fig(640, 160)
    f.text(20, 24, f"driving at 22.86 W for {minutes:g} minutes", "", "start")
    f.rect(20, 46, 600, 44, "box", 4)
    f.rect(20, 46, round(600 * left / energy, 1), 44, "soft", 4)
    x = 20 + 600 * (energy - usable) / energy
    f.line(x, 40, x, 100, "line dash"); f.text(x, 118, "planned stop", "dim")
    f.text(620, 118, f"{max(left, 0):.2f} Wh left of {energy:.2f} Wh", "", "end")
    f.save(f"power-batteries/tank-{i}")

p = Plot((0, 45), (0, 240), "power drawn (W)", "minutes", xticks=9, yticks=4)
p.series([(w, 19.54 / w * 60) for w in [5.5 + 0.5 * k for k in range(80)]])
for w, m in [(5.88, 199.3), (22.86, 51.3), (45.06, 26.0)]:
    if w <= 45:
        p.circle(p.X(w), p.Y(m), 5, "fill-accent")
p.label(7.0, 199, "waiting", "t-accent"); p.label(22.86, 68, "driving", "t-accent")
p.save("power-batteries/runtime")

f = Fig(640, 230)
f.text(20, 22, "current a 2.2 Ah pack allows at each rating, to scale", "dim", "start")
X = lambda a: 100 + a * 40
for j, c in enumerate([1, 2, 5]):
    y = 46 + j * 40
    f.text(88, y + 16, f"{c}C", "", "end"); f.rect(100, y, c * 2.2 * 40, 22, "box", 2)
    f.text(100 + c * 2.2 * 40 + 8, y + 16, f"{c * 2.2:.1f} A", "", "start")
f.line(X(4.06), 34, X(4.06), 176, "line dash"); f.text(X(4.06), 200, "stalled motors need 4.06 A", "t-accent")
f.save("power-batteries/c-limits")

steps = [("before", "look for swelling, cracks, leaks or damaged leads"),
         ("set up", "the charger made for this pack, on a surface that will not burn"),
         ("during", "stay nearby; stop if it gets hot, hisses, smells or swells"),
         ("after", "unplug it once full and store it cool and dry")]
for i in range(1, 5):
    f = Fig(640, 210)
    for k, (head, words) in enumerate(steps):
        y = 12 + k * 48
        f.rect(20, y, 600, 40, "soft" if k == i - 1 else "box", 6)
        f.text(36, y + 25, head, "", "start"); f.text(130, y + 25, words if k < i else "", "dim", "start")
    f.save(f"power-batteries/care-{i}")
