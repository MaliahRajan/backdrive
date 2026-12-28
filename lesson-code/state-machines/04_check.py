RULES = {
    ("IDLE", "start"): "DRIVING",
    ("DRIVING", "near"): "ARRIVED",
    ("DRIVING", "stop"): "IDLE",
    ("DRIVING", "timeout"): "FAULT",
    ("ARRIVED", "reset"): "IDLE",
    ("FAULT", "reset"): "DRIVING",      # a careless rule, on purpose
}


def ways_into(target, rules):
    found = []
    for (state, event), new_state in rules.items():
        if new_state == target:
            found.append((state, event))
    return found


for way in ways_into("DRIVING", RULES):
    print("motors can start from", way)

allowed = [("IDLE", "start")]
problems = []
for way in ways_into("DRIVING", RULES):
    if way not in allowed:
        problems.append(way)
print("unexpected:", problems)
