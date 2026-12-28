from _nav import navigate

for box, recover in (("gone", False), ("gone", True), ("doorway", True)):
    r = navigate(box=box, recover=recover)
    print(f"box {box}, recovery {recover}:")
    for line in r["log"]:
        print("   ", line)
