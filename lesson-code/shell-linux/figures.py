import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

NODES = {"/": (270, 14), "home": (270, 74), "pi": (270, 134), "robot": (270, 194), "drive.py": (110, 254), "logs": (430, 254)}
LINKS = [("/", "home"), ("home", "pi"), ("pi", "robot"), ("robot", "drive.py"), ("robot", "logs")]


def tree(hot=()):
    f = Fig(640, 300)
    for a, b in LINKS:
        (x1, y1), (x2, y2) = NODES[a], NODES[b]
        f.line(x1 + 50, y1 + 34, x2 + 50, y2, "line")
    for name, (x, y) in NODES.items():
        f.box(x, y, 100, 34, name, "", "soft" if name in hot else "box")
    return f


tree().save("shell-linux/tree")
for n, (hot, words) in enumerate([(("pi",), "you are in /home/pi"), (("robot",), "cd robot"),
                                   (("logs",), "cd logs"), (("robot",), "cd ..")], 1):
    f = tree(hot)
    f.text(20, 24, words, "t-accent", "start")
    f.save(f"shell-linux/walk-{n}")

parts = [("-", "kind"), ("rwx", "owner"), ("r--", "group"), ("r--", "others")]
for n in range(1, 5):
    f = Fig(640, 150)
    for i, (letters, who) in enumerate(parts):
        f.box(60 + i * 135, 30, 115, 50, letters, "", "soft" if i == n - 1 else "box")
        f.text(117 + i * 135, 108, who, "t-accent" if i == n - 1 else "dim")
    f.text(320, 140, "-rwxr--r--", "dim")
    f.save(f"shell-linux/mode-{n}")

stages = [("cat run.log", "5 lines"), ("grep WARNING", "2 lines"), ("wc -l", "the number 2")]
for n in range(1, 4):
    f = Fig(640, 120)
    chain(f, 24, stages, (n - 1,))
    f.text(320, 108, ["every line flows out", "only matching lines pass", "the lines are counted"][n - 1], "dim")
    f.save(f"shell-linux/pipe-{n}")

for n, (hot, words) in enumerate([(0, "the shell starts the program and gives it a number"), (1, "it runs until it finishes or is told to end"),
                                   (2, "Ctrl and C, or kill, sends a signal"), (3, "the process is gone; its exit status remains")], 1):
    f = Fig(640, 120)
    chain(f, 24, [("start", "python3 drive.py"), ("running", "has a PID"), ("signal", "please end"), ("ended", "exit status")], (hot,))
    f.text(320, 108, words, "dim")
    f.save(f"shell-linux/process-{n}")

f = Fig(640, 140)
f.box(30, 30, 200, 70, "your computer", "keyboard and screen")
f.box(410, 30, 200, 70, "robot computer", "runs the commands", "soft")
f.arrow(230, 52, 410, 52); f.text(320, 44, "what you type", "dim")
f.arrow(410, 80, 230, 80); f.text(320, 98, "what it prints", "dim")
f.text(320, 130, "ssh: an encrypted connection", "dim")
f.save("shell-linux/ssh")
