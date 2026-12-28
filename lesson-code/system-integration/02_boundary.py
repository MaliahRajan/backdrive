# Check a message where it arrives. Refuse it, and say why, instead of guessing.
def problems(message, now):
    found = []
    if "x" not in message:
        found.append("no distance")
    if message.get("units") != "m":
        found.append("units are not metres")
    if message.get("frame") != "arm_base":
        found.append("frame is not arm_base")
    if not 0 <= now - message.get("stamp", 0.0) <= 0.2:
        found.append("older than 0.2 s, or stamped in the future")
    return found


good = {"x": 0.30, "units": "m", "frame": "arm_base", "stamp": 9.95}
bad = {"x": 200, "units": "mm", "frame": "camera", "stamp": 9.0}
for name, message in [("good", good), ("bad", bad)]:
    found = problems(message, now=10.0)
    print(f"{name}: {', '.join(found) if found else 'accepted'}")
