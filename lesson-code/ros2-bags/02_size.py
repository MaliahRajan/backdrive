# How big is a recording? Data only, ignoring the bag's own bookkeeping.

topics = {
    "/distance": (4, 10),                     # bytes per message, messages per second
    "/cmd_vel": (48, 10),
    "/camera/image": (640 * 480 * 3, 30),
}

for name, (size, rate) in topics.items():
    per_minute = size * rate * 60
    print(f"{name:14s}{per_minute / 1e6:10.3f} MB per minute")

total = sum(size * rate for size, rate in topics.values())
print(f"ten minutes of all three: {total * 600 / 1e9:.1f} GB")
