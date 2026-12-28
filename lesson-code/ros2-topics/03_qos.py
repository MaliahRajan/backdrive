# Which publisher and subscriber pairs connect? The two rules used in this lesson.

def connects(pub_reliability, sub_reliability, pub_durability="volatile", sub_durability="volatile"):
    if pub_reliability == "best effort" and sub_reliability == "reliable":
        return False
    if pub_durability == "volatile" and sub_durability == "transient local":
        return False
    return True


print("publisher    subscriber   connect?")
for pub in ("reliable", "best effort"):
    for sub in ("reliable", "best effort"):
        print(f"{pub:<12} {sub:<12} {'yes' if connects(pub, sub) else 'NO'}")

print()
print("publisher        subscriber       connect?")
for pub in ("transient local", "volatile"):
    for sub in ("transient local", "volatile"):
        ok = connects("reliable", "reliable", pub, sub)
        print(f"{pub:<16} {sub:<16} {'yes' if ok else 'NO'}")
