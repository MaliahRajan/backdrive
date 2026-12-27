def step(state, button_down, reset_pressed, data_ok):
    """One tick of a stop that latches. Returns 'run' or 'stopped'."""
    if button_down or not data_ok:
        return "stopped"
    if state == "stopped" and not reset_pressed:
        return "stopped"
    return "run"


ticks = [  # what happened, button_down, reset_pressed, data_ok
    ("normal",              False, False, True),
    ("button pushed",       True,  False, True),
    ("button released",     False, False, True),
    ("reset pressed",       False, True,  True),
    ("sensor reads nan",    False, False, False),
    ("sensor fine again",   False, False, True),
    ("reset, button held",  True,  True,  True),
    ("released, reset",     False, True,  True),
]

if __name__ == "__main__":
    state = "run"
    for what, down, reset, ok in ticks:
        state = step(state, down, reset, ok)
        print(f"{what:20} -> {state}")
