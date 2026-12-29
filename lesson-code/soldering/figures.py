import sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

heat, lap = import_module("02_heat"), import_module("03_splice")
times = [i / 10 for i in range(121)]

# Anatomy of a through-hole joint, cut down the middle.
f = Fig(640, 270)
f.rect(120, 150, 170, 34, "soft", 2); f.rect(350, 150, 170, 34, "soft", 2)
f.rect(200, 138, 90, 12, "box", 2); f.rect(350, 138, 90, 12, "box", 2)
f.path([(214, 138), (262, 130), (290, 112), (305, 76), (305, 138), (214, 138)], "line")
f.path([(426, 138), (378, 130), (350, 112), (335, 76), (335, 138), (426, 138)], "line")
f.rect(308, 40, 24, 190, "box", 2)
f.text(320, 30, "component lead"); f.line(372, 70, 338, 88); f.text(378, 70, "solder fillet: hollow sides", "", "start")
f.line(470, 110, 420, 140); f.text(476, 108, "copper pad", "", "start")
f.line(130, 108, 225, 137); f.text(124, 100, "thin copper-tin layer", "dim")
f.text(150, 205, "circuit board", "dim"); f.line(250, 232, 306, 205); f.text(244, 240, "lead is trimmed later", "dim", "end")
f.save("soldering/anatomy")

p = Plot((0, 10), (0, 350), "time the iron is on the joint (s)", "joint temperature (°C)", xticks=5, yticks=7)
p.hline(heat.FLOW["leaded"])
for contact, cls in [("bridged", "accent"), ("dry", "second"), ("oxidised", "line")]:
    p.series([(t, heat.temperature("pad", "chisel", contact, 340, t)) for t in times[:101]], cls)
p.label(2.4, 310, "bridged with solder"); p.label(6.2, 262, "clean but dry", "t-second"); p.label(6.2, 108, "oxidised tip", "dim")
p.label(7.2, 182, "solder flows here", "dim")
f = p
f.save("soldering/contact")

p = Plot((0, 12), (0, 350), "time the iron is on the joint (s)", "joint temperature (°C)", xticks=6, yticks=7)
p.hline(heat.FLOW["leaded"])
for args, cls in [(("pad", "chisel"), "line"), (("plane", "broad"), "accent"), (("plane", "chisel"), "second")]:
    p.series([(t, heat.temperature(*args, "bridged", 340, t)) for t in times], cls)
p.label(2.2, 318, "small pad, chisel tip", "dim"); p.label(7.4, 285, "ground plane, broad tip"); p.label(7.4, 180, "ground plane, chisel tip", "t-second")
p.save("soldering/plane")

f = Fig(640, 260)
steps = [("1  Heat both", "tip on pad and lead"), ("2  Feed", "solder into the joint"), ("3  Solder away", "iron stays a moment"), ("4  Iron away", "do not move it")]
for i, (title, sub) in enumerate(steps):
    x = 8 + i * 158
    f.rect(x, 12, 150, 236, "box")
    f.text(x + 75, 38, title); f.text(x + 75, 232, sub, "dim")
    f.rect(x + 20, 176, 110, 16, "soft", 2); f.rect(x + 42, 170, 66, 6, "box", 1)
    f.line(x + 75, 100, x + 75, 208, "line")
    if i < 3:
        f.line(x + 24, 92, x + 68, 166, "accent")
    if i == 1:
        f.line(x + 134, 100, x + 80, 164, "second")
    if i >= 1:
        h = 34 if i >= 2 else 16
        f.path([(x + 46, 170), (x + 68, 170 - h / 3), (x + 75, 170 - h), (x + 82, 170 - h / 3), (x + 104, 170)], "line")
f.save("soldering/steps")

short, long, tube = lap.splice(1.0, 2.0)
S, x0 = 18, 320
f = Fig(640, 230)
half, gap = short / 2 * S, lap.GAP * S
f.rect(30, 62, x0 - half - gap - 30, 2.0 * S, "soft", 4); f.rect(x0 + half + gap, 62, 610 - x0 - half - gap, 2.0 * S, "soft", 4)
f.rect(x0 - half - gap, 71, 2 * half + gap, 1.0 * S / 2, "box", 1); f.rect(x0 - half, 80, 2 * half + gap, 1.0 * S / 2, "box", 1)
f.line(x0 - half, 55, x0 + half, 55); f.text(x0, 45, f"overlap {short:.0f} to {long:.0f} mm")
a, b = x0 - tube / 2 * S, x0 + tube / 2 * S
f.line(a, 122, b, 122, "accent"); f.line(a, 114, a, 130, "accent"); f.line(b, 114, b, 130, "accent")
f.text(x0, 148, f"heat-shrink sleeve: at least {tube:.0f} mm", "t-accent")
f.text(x0, 185, "1 mm wire, 2 mm over the insulation", "dim")
f.text(x0, 204, "slide the sleeve on before you solder", "dim")
f.save("soldering/splice")

f = Fig(640, 190)
shapes = [("good", [(-52, 0), (-20, -8), (-7, -26), (-4, -54)], "hollow sides"),
          ("not wetted", [(-30, 0), (-34, -14), (-26, -28), (-10, -30), (-4, -26)], "a ball on the pad"),
          ("starved", [(-24, 0), (-8, -4), (-4, -12)], "too little solder"),
          ("too much", [(-52, 0), (-50, -34), (-30, -54), (-4, -62)], "lead and edge hidden")]
for i, (name, side, note) in enumerate(shapes):
    c = 80 + i * 160
    f.rect(c - 66, 130, 132, 14, "soft", 2); f.rect(c - 54, 124, 108, 6, "box", 1)
    f.rect(c - 4, 48, 8, 112, "box", 1)
    for s in (1, -1):
        f.path([(c - s * x, 124 + y) for x, y in side], "accent" if i == 0 else "line")
    f.text(c, 30, name); f.text(c, 178, note, "dim")
f.save("soldering/bad-joints")

f = Fig(640, 260)
f.rect(60, 200, 520, 14, "soft", 3); f.rect(290, 188, 60, 12, "box", 2)
f.path([(320, 184), (306, 160), (328, 134), (308, 108), (326, 80), (316, 50)], "line dash")
f.text(344, 66, "fume rises straight up", "dim", "start")
f.circle(320, 40, 26, "soft"); f.text(320, 45, "no")
f.circle(150, 80, 26); f.text(150, 85, "yes"); f.text(150, 130, "head to the side", "dim")
f.rect(470, 120, 100, 60, "box"); f.text(520, 148, "extractor"); f.text(520, 166, "close in", "dim")
f.arrow(335, 150, 464, 150, "second")
f.save("soldering/fume")


# Walk: setting up before the iron is hot. Each step adds to the same bench.
titles = ["nothing connected", "somewhere safe for the heat", "fume", "eyes", "lead, after the work"]
for k in range(1, 6):
    f = Fig(640, 290)
    f.text(320, 24, titles[k - 1])
    f.rect(30, 220, 580, 14, "soft", 3)
    f.rect(250, 206, 110, 14, "box", 2); f.text(305, 254, "board", "dim")
    f.box(40, 140, 130, 56, "battery" if k == 1 else "battery out", "kept away")
    if k == 1:
        f.text(305, 160, "supply off,"); f.text(305, 180, "battery out")
        f.path([(170, 196), (250, 212)], "line dash"); f.text(214, 196, "✕", "t-accent")
    if k >= 2:
        f.path([(440, 220), (460, 190), (500, 220)], "line"); f.line(450, 186, 472, 175, "accent"); f.line(472, 175, 560, 130, "line")
        f.text(505, 254, "iron in its stand", "dim")
        f.rect(236, 196, 14, 24, "box", 2); f.rect(360, 196, 14, 24, "box", 2)
        f.text(305, 274, "clamped, on a surface that will not burn", "dim")
    if k >= 3:
        f.box(362, 144, 82, 42, "extractor", "")
        f.path([(305, 204), (320, 168), (360, 165)], "line dash")
        f.circle(180, 84, 24, "soft"); f.text(180, 128, "head to the side", "dim")
        f.text(403, 134, "close", "dim")
    if k >= 4:
        f.rect(166, 76, 12, 10, "box", 3); f.rect(184, 76, 12, 10, "box", 3); f.line(178, 80, 184, 80)
        f.text(180, 52, "safety glasses", "dim")
    if k == 5:
        f.box(380, 40, 182, 60, "wash hands, face", "wipe the bench", "soft")
        f.text(471, 118, "no food or drink here", "dim")
    f.save(f"soldering/setup-{k}")

# Walk: one through-hole joint.
titles = ["rest the tip on pad and lead", "feed solder on the far side", "take the solder wire away",
          "take the iron away, up the lead", "keep still while it freezes", "glasses on: hold the spare lead and cut"]
for k in range(1, 7):
    f = Fig(640, 300)
    f.text(320, 24, titles[k - 1])
    if k == 1:
        f.text(320, 46, "glasses on, extraction running, nothing powered", "dim")
    f.rect(150, 230, 340, 34, "soft", 2)
    f.rect(230, 218, 180, 12, "box", 2)
    top = 158 if k == 6 else 70
    f.rect(312, top, 16, 280 - top, "box", 2)
    if k >= 2:
        h, w = (22, 56) if k == 2 else (48, 80)
        for s in (1, -1):
            f.path([(320 + s * w, 218), (320 + s * (w * 0.45), 218 - h * 0.35), (320 + s * 12, 218 - h * 0.75), (320 + s * 8, 218 - h)], "line")
    if k <= 3:
        f.path([(130, 110), (284, 206), (311, 216)], "accent"); f.text(130, 100, "iron tip")
    if k == 4:
        f.line(160, 60, 300, 140, "accent"); f.arrow(250, 150, 296, 100, "line"); f.text(150, 52, "iron tip")
    if k == 2:
        f.line(520, 100, 336, 200, "second"); f.text(526, 92, "solder wire", "t-second")
    if k == 3:
        f.line(540, 74, 400, 146, "second"); f.arrow(410, 160, 466, 130, "line"); f.text(546, 64, "solder wire", "t-second")
    if k == 5:
        f.text(470, 170, "do not move it", "t-accent", "start")
    if k == 6:
        f.rect(330, 60, 16, 76, "box", 2); f.text(356, 100, "spare lead, held", "", "start")
        f.arrow(230, 156, 306, 156, "accent"); f.arrow(410, 156, 334, 156, "accent")
        f.text(200, 142, "flush cutters", "dim")
    f.text(440, 284, "circuit board", "dim", "start"); f.text(225, 206, "pad", "dim", "end")
    f.save(f"soldering/joint-{k}")

# Walk: clearing a bridge with solder wick.
titles = ["a bridge joins two pads", "lay the braid on the joint", "press the iron on the braid",
          "the braid soaks up the solder", "lift braid and iron together"]
for k in range(1, 6):
    f = Fig(640, 270)
    f.text(320, 24, titles[k - 1])
    f.rect(110, 200, 420, 30, "soft", 2)
    for x in (200, 360):
        f.rect(x, 188, 80, 12, "box", 2); f.text(x + 40, 250, "pad", "dim")
    if k <= 3:
        f.path([(202, 188), (240, 152), (320, 176), (400, 152), (438, 188)], "line")
        if k == 1:
            f.text(320, 130, "solder bridge", "t-accent")
    if k >= 4:
        for x in (200, 360):
            f.path([(x + 4, 188), (x + 40, 180), (x + 76, 188)], "line")
    if k >= 2:
        y = 70 if k == 5 else 138
        for i in range(19):
            x = 150 + i * 20
            f.line(x, y, x + 12, y + 12, "line"); f.line(x + 12, y, x, y + 12, "line")
        if k >= 4:
            f.rect(200, y - 2, 240, 16, "soft", 6)
            for i in range(3, 14):
                x = 150 + i * 20
                f.line(x, y, x + 12, y + 12, "line"); f.line(x + 12, y, x, y + 12, "line")
        f.circle(566, y + 6, 26); f.text(566, y + 50, "reel: hold here", "dim")
        f.line(530, y + 6, 540, y + 6)
    if k >= 3:
        y = 68 if k == 5 else 136
        f.line(150, y - 76 if k < 5 else 34, 300, y, "accent"); f.text(116, 60, "iron")
    if k == 5:
        f.arrow(470, 150, 470, 106, "accent")
    f.save(f"soldering/wick-{k}")
