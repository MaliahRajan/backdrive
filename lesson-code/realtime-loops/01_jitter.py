# The loop times of 200 trips. Made up, but shaped like a real log:
# mostly steady, with a slow trip now and then.
DEADLINE_MS = 10.0


def trip_time(i):
    """Milliseconds of work in trip number i."""
    time = 4.0 + (i * 37 % 11) / 10      # a small wobble
    if i % 50 == 49:                     # every 50th trip writes a log file
        time += 9.0
    return time


times = []
for i in range(200):
    times.append(trip_time(i))

late = 0
for time in times:
    if time > DEADLINE_MS:
        late += 1

print(f"shortest trip: {min(times):5.1f} ms")
print(f"average trip:  {sum(times) / len(times):5.1f} ms")
print(f"longest trip:  {max(times):5.1f} ms")
print(f"later than {DEADLINE_MS:.0f} ms: {late} of {len(times)}")
