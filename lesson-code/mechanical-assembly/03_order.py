# Check an assembly order: has everything a step needs been done already?
needs = {
    "insert": [],
    "centre servo": [],
    "servo in bracket": ["centre servo", "insert"],
    "horn on servo": ["servo in bracket"],
    "link on horn": ["horn on servo"],
    "cable ties": ["link on horn"],
}


def check(order):
    done = []
    for step in order:
        for need in needs[step]:
            if need not in done:
                return f"'{step}' comes before '{need}'"
        done.append(step)
    return "fine"


print(check(["insert", "centre servo", "servo in bracket", "horn on servo", "link on horn", "cable ties"]))
print(check(["insert", "servo in bracket", "centre servo", "horn on servo", "link on horn", "cable ties"]))
print(check(["centre servo", "insert", "servo in bracket", "link on horn", "horn on servo", "cable ties"]))
