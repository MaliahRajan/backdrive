# A model of the build cache. This is not Docker: it only applies the rule
# "a changed step is rebuilt, and so is every step after it".

def rebuilt(steps, changed_file):
    """Return the steps that must run again after changed_file is edited."""
    for number, (step, uses) in enumerate(steps):
        if changed_file in uses:
            return [name for name, _ in steps[number:]]
    return []


install = ("RUN install libraries", [])
everything_first = [
    ("FROM python", []),
    ("COPY everything", ["wall.py", "needs.txt"]),
    install,
]
list_first = [
    ("FROM python", []),
    ("COPY needs.txt", ["needs.txt"]),
    install,
    ("COPY wall.py", ["wall.py"]),
]

for title, steps in [("copy everything first", everything_first),
                     ("copy the list first", list_first)]:
    print(title)
    for changed in ["wall.py", "needs.txt"]:
        again = rebuilt(steps, changed)
        print(f"  edit {changed}: {len(again)} rebuilt: {', '.join(again)}")
