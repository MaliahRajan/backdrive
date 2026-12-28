# Three changes: what the laptop tests say, and what happens on the robot.
CHANGES = {
    # name:        (tests pass, starts on the robot)
    "new message": (True, True),
    "new rule": (False, True),
    "settings file": (True, False),
}

print("change          tests    on the robot")
for name, (tests, starts) in CHANGES.items():
    robot = "will not start" if not starts else ("works" if tests else "drives past the mark")
    print(f"{name:15} {'pass' if tests else 'FAIL':8} {robot}")
