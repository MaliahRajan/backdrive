RULES = {
    ("IDLE", "start"): "DRIVING",
    ("DRIVING", "near"): "ARRIVED",
    ("DRIVING", "stop"): "IDLE",
    ("DRIVING", "timeout"): "FAULT",
    ("ARRIVED", "reset"): "IDLE",
    ("FAULT", "reset"): "IDLE",
}
SPEED_CM_S = {"IDLE": 0, "DRIVING": 20, "ARRIVED": 0, "FAULT": 0}


def handle(state, event):
    new_state = RULES.get((state, event), state)
    if new_state != state:
        print(f"  {state} -> {new_state} on {event}, speed {SPEED_CM_S[new_state]}")
    else:
        print(f"  {event} ignored in {state}")
    return new_state


state = "IDLE"
for event in ["start", "timeout", "start", "near", "reset", "start", "near"]:
    state = handle(state, event)
print("finished in", state)
