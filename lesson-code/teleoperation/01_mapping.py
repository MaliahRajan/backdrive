"""From the leader's motor readings to commands for the follower."""
TICKS = 4096                                  # ticks in one turn
ZERO_LEADER = [2048, 2048]                    # leader reading with each joint at 0 degrees
ZERO_FOLLOWER = [2048, 2162]                  # the follower's elbow was fitted differently


def degrees_from_ticks(ticks, zero):
    return (ticks - zero) * 360 / TICKS


def ticks_from_degrees(deg, zero):
    return round(zero + deg * TICKS / 360)


reading = [3186, 1479]                        # what the leader reports now
angles = [degrees_from_ticks(t, z) for t, z in zip(reading, ZERO_LEADER)]
print(f"leader angles:       {angles[0]:6.1f} {angles[1]:6.1f} degrees")
right = [ticks_from_degrees(a, z) for a, z in zip(angles, ZERO_FOLLOWER)]
print(f"send to follower:    {right[0]:6d} {right[1]:6d} ticks")
print(f"raw ticks copied:    {reading[0]:6d} {reading[1]:6d} ticks")
error = degrees_from_ticks(reading[1], ZERO_FOLLOWER[1]) - angles[1]
print(f"elbow error if you copy raw ticks: {error:.1f} degrees")
