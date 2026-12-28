from _view import View, pose

E, H = pose(30, 60)
CUP = (0.093, 0.310)


def base(s=800):
    f = View(130, 300, s)
    f.seg((-0.06, 0), (0.30, 0), "axis").seg((0, -0.03), (0, 0.34), "axis")
    f.at((0.30, 0), "x", 12, 4, "dim").at((0, 0.34), "y", -12, 8, "dim")
    return f


# Walk 1: the hand's position as two numbers.
for i in range(1, 5):
    f = base()
    f.arm(30, 60)
    lines = [("shoulder is (0, 0)", "dim")]
    if i >= 2:
        f.vec((0, 0), H, "accent")
        lines.append(("position of the hand", "t-accent"))
    if i >= 3:
        f.seg((0, 0), (H[0], 0), "line dash")
        f.at((H[0] / 2, 0), "0.173", 0, 18)
        lines.append(("x part: 0.173 m", ""))
    if i >= 4:
        f.seg((H[0], 0), H, "line dash")
        f.at((H[0], 0.05), "0.250", 10, 4, "", "start")
        lines.append(("y part: 0.250 m", ""))
    f.notes(440, lines)
    f.save(f"vectors/parts-{i}")

# Walk 2: tip to tail.
for i in range(1, 5):
    f = base()
    f.dot((0, 0), 6, "box")
    f.vec((0, 0), E, "accent")
    lines = [("link 1 = (0.173, 0.100)", "")]
    if i >= 2:
        f.vec(E, H, "second")
        lines.append(("link 2 = (0.000, 0.150)", "t-second"))
    if i >= 3:
        f.vec((0, 0), H, "line dash")
        lines.append(("hand = link1 + link2", ""))
        lines.append(("     = (0.173, 0.250)", ""))
    if i >= 4:
        f.vec((0, 0), (0, 0.15), "second")
        f.vec((0, 0.15), H, "accent")
        lines.append(("other order: same hand", "dim"))
    f.notes(440, lines)
    f.save(f"vectors/tip-{i}")

# Walk 3: length and direction.
for i in range(1, 5):
    f = base()
    f.vec((0, 0), H, "accent")
    lines = [("hand = (0.173, 0.250)", "")]
    if i >= 2:
        f.seg((0, 0), (H[0], 0), "line dash").seg((H[0], 0), H, "line dash")
        lines.append(("sides 0.173 and 0.250", ""))
    if i >= 3:
        lines.append(("length 0.304 m", "t-accent"))
    if i >= 4:
        f.arc((0, 0), 0.05, 0, 55.3)
        lines.append(("direction 55.3 deg", "t-accent"))
    f.notes(440, lines)
    f.save(f"vectors/length-{i}")

# Walk 4: stepping to the cup along a unit vector. A closer view, same scale both ways.
u = ((CUP[0] - H[0]) / 0.1, (CUP[1] - H[1]) / 0.1)
for i in range(1, 5):
    f = View(-70, 1010, 3000)
    f.dot(H, 6).dot(CUP, 10, "box")
    f.at(H, "start", 12, 20, "dim", "start").at(CUP, "cup", 0, -18, "dim")
    p = H
    for k in range(i):
        q = CUP if k == 3 else (H[0] + 0.03 * (k + 1) * u[0], H[1] + 0.03 * (k + 1) * u[1])
        f.vec(p, q, "accent" if k == i - 1 else "line")
        p = q
    f.dot(p, 5, "fill-accent")
    left = max(0.0, 0.10 - 0.03 * i)
    f.notes(490, [(f"step {i}", ""), (f"moved {min(0.10, 0.03 * i):.2f} m", ""), (f"left {left:.2f} m", "t-accent")])
    f.save(f"vectors/step-{i}")

# Static: subtraction.
f = base()
f.arm(30, 60, "axis")
f.vec((0, 0), H, "line").vec((0, 0), CUP, "line").vec(H, CUP, "accent")
f.dot(CUP, 8, "box")
f.at(CUP, "cup", -16, -8, "dim").at(H, "hand", 16, 6, "dim", "start")
f.notes(430, [("cup  = (0.093, 0.310)", ""), ("hand = (0.173, 0.250)", ""), ("cup - hand", "t-accent"), ("= (-0.080, 0.060)", "t-accent")])
f.save("vectors/subtract")
