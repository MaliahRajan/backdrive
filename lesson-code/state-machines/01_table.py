# (state, event) -> next state. A pair that is not listed changes nothing.
RULES = {
    ("IDLE", "start"): "DRIVING",
    ("DRIVING", "near"): "ARRIVED",
    ("DRIVING", "stop"): "IDLE",
    ("DRIVING", "timeout"): "FAULT",
    ("ARRIVED", "reset"): "IDLE",
    ("FAULT", "reset"): "IDLE",
}


def next_state(state, event):
    return RULES.get((state, event), state)


state = "IDLE"
for event in ["near", "start", "far", "start", "near", "start", "reset"]:
    new_state = next_state(state, event)
    print(f"{state:8} {event:6} -> {new_state}")
    state = new_state
