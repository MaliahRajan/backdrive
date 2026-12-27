def step(state, button_down, data_ok, reset_was, reset_now, start):
    """One tick of a stop that latches. Returns 'stopped', 'ready' or 'run'."""
    if button_down or not data_ok:
        return "stopped"
    if state == "stopped":
        released = reset_was and not reset_now  # act when the reset is let go
        return "ready" if released else "stopped"
    if state == "ready" and not start:
        return "ready"
    return "run"


ticks = [  # what happened, button_down, data_ok, reset_now, start
    ("power on",            False, True,  False, False),
    ("reset held down",     False, True,  True,  False),
    ("reset let go",        False, True,  False, False),
    ("start pressed",       False, True,  False, True),
    ("button pushed",       True,  True,  False, False),
    ("button released",     False, True,  False, False),
    ("sensor reads nan",    False, False, True,  False),
    ("fine, reset held",    False, True,  True,  False),
    ("reset let go",        False, True,  False, False),
    ("start pressed",       False, True,  False, True),
]

if __name__ == "__main__":
    state, reset_was = "stopped", False  # never start in "run"
    for what, down, ok, reset, start in ticks:
        state = step(state, down, ok, reset_was, reset, start)
        reset_was = reset
        print(f"{what:20} -> {state}")
