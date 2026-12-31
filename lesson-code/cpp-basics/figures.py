import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

HERE = Path(__file__).parent
N = "cpp-basics"

# From text to a running program.
for i, words in enumerate([
    "you write text in a file",
    "the compiler reads all of it and checks it",
    "if nothing is wrong, it writes a new file the computer can run",
    "you run that new file",
], 1):
    f = Fig(640, 130)
    chain(f, 24, [("01_hello.cpp", "your text"), ("g++", "compiler"), ("hello", "program"), ("output", "on screen")], (i - 1,))
    f.text(320, 116, words, "dim")
    f.save(f"{N}/build-{i}")

# Three types, with values taken from the program's own output.
out = (HERE / "01_hello.sh.out").read_text().splitlines()
f = Fig(640, 160)
for x, kind, value, note in [(20, "int", "100", "a whole number"), (232, "double", "20.0", "may have a fraction"), (444, "bool", "true", "true or false")]:
    f.text(x + 88, 24, kind, "t-accent")
    f.rect(x, 36, 176, 56, "soft")
    f.text(x + 88, 69, value)
    f.text(x + 88, 116, note, "dim")
f.text(320, 148, f"the two divisions print: {out[3]}  and  {out[4]}", "dim")
f.save(f"{N}/types")

# Header and two source files.
for i, words in enumerate([
    "main.cpp includes the header, so it knows the names and types",
    "wall.cpp includes it too and says how each function works",
    "each .cpp file is compiled on its own",
    "the linker joins the two pieces into one program",
], 1):
    f = Fig(640, 250)
    f.box(240, 10, 160, 44, "02_wall.h", "", "soft" if i <= 2 else "box")
    f.box(60, 90, 190, 44, "02_main.cpp", "", "soft" if i == 1 else "box")
    f.box(390, 90, 190, 44, "02_wall.cpp", "", "soft" if i == 2 else "box")
    f.arrow(262, 54, 190, 86); f.arrow(378, 54, 450, 86)
    for x, name in [(90, "main piece"), (420, "wall piece")]:
        if i >= 3:
            f.arrow(x + 65, 134, x + 65, 160)
            f.box(x, 164, 130, 34, name, "", "soft" if i == 3 else "box")
    if i == 4:
        f.arrow(155, 198, 268, 218); f.arrow(485, 198, 372, 218)
        f.box(270, 204, 100, 30, "program", "", "soft")
    f.text(320, 246, words, "dim")
    f.save(f"{N}/headers-{i}")

# Copy against reference.
frames = [
    ("main has one variable", None, "100", False),
    ("by_value gets its own copy", "copy: 100", "100", False),
    ("the copy changes and is then thrown away", "copy: 90", "100", False),
    ("by_reference gets another name for the same box", "ref", "100", True),
    ("writing through the reference changes main's variable", "ref", "90", True),
]
for i, (words, inside, value, same) in enumerate(frames, 1):
    f = Fig(640, 200)
    f.text(140, 24, "inside main", "dim"); f.text(470, 24, "inside the function", "dim")
    f.box(60, 44, 160, 56, f"gap_cm: {value}", "", "soft" if i in (1, 5) else "box")
    if inside == "ref":
        f.box(390, 44, 160, 56, "gap_cm", "a reference", "soft")
        f.arrow(386, 72, 226, 72, "accent")
    elif inside:
        f.box(390, 44, 160, 56, inside, "", "soft")
    f.text(320, 150, words)
    f.save(f"{N}/refs-{i}")

f = Fig(640, 170)
for x, head, a, b, cls in [(20, "double gap_cm", "gets a copy", "caller is safe", "box"), (232, "double& gap_cm", "same variable", "may change it", "soft"), (444, "const double& gap_cm", "same variable", "may only read it", "box")]:
    f.rect(x, 20, 176, 120, cls)
    f.text(x + 88, 50, head, "t-accent"); f.text(x + 88, 90, a); f.text(x + 88, 116, b, "dim")
f.text(320, 162, "three ways to hand a value to a function", "dim")
f.save(f"{N}/passing")

# Reading a compiler error.
line = (HERE / "04_errors.sh.out").read_text().splitlines()[0]
file, row, col, _, msg = [p.strip() for p in line.split(":", 4)]
parts = [("file", file), ("line", row), ("column", col), ("what is wrong", msg)]
for i in range(1, 5):
    f = Fig(640, 190)
    for k, (head, value) in enumerate(parts):
        y = 14 + k * 38
        f.text(150, y + 20, head, "dim", "end")
        f.rect(170, y, 450, 30, "soft" if k == i - 1 else "box", 5)
        f.text(184, y + 20, value, "", "start")
    f.text(320, 182, "one line of the compiler's report, split at its colons", "dim")
    f.save(f"{N}/error-{i}")

f = Fig(640, 190)
for x, head, items, cls in [(20, "the compiler catches", ["a misspelt name", "writing to a const", "text where a number goes"], "soft"),
                            (330, "it does not catch", ["a wrong formula", "a copy where you wanted a reference", "a limit that is too small"], "box")]:
    f.rect(x, 14, 290, 160, cls)
    f.text(x + 145, 42, head, "t-accent")
    for k, item in enumerate(items):
        f.text(x + 145, 80 + k * 32, item)
f.save(f"{N}/catches")

def robot(f, x, y):
    """A two-wheeled robot seen from the side. x is its front and y the ground."""
    f.rect(x - 70, y - 52, 70, 38, "soft"); f.circle(x - 54, y - 11, 11); f.circle(x - 16, y - 11, 11)
    f.circle(x - 7, y - 40, 5, "fill-accent")


def facing(f, gap, y, wall=560, note=""):
    """The robot `gap` cm short of a wall, drawn at 4 units to the cm."""
    x = wall - gap * 4
    robot(f, x, y)
    f.line(wall, y - 78, wall, y, "line"); f.text(wall + 30, y - 30, "wall", "dim")
    f.line(20, y, 620, y, "axis")
    if gap:
        f.line(x, y - 40, wall, y - 40, "line dash"); f.text((x + wall) / 2, y - 48, f"{gap:g} cm", "t-accent")
    if note:
        f.text(320, y + 24, note, "dim")

f = Fig(640, 200)
facing(f, 30, 180)
for x, w, text in [(12, 180, "int gap_cm = 100;"), (204, 236, "double speed_cm_s = 20.0;"), (452, 176, "bool motors_on = true;")]:
    f.rect(x, 16, w, 36, "box"); f.text(x + w / 2, 39, text)
f.text(320, 78, "each value is declared with its kind", "dim")
f.save("cpp-basics/values")
