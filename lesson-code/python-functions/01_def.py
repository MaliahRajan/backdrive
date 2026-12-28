def must_stop(gap_cm, limit_cm=30):
    return gap_cm <= limit_cm


def time_to_wall_s(gap_cm, speed_cm_s):
    return gap_cm / speed_cm_s


print(must_stop(80))                      # limit_cm is 30
print(must_stop(25))
print(must_stop(40, 50))                  # limit_cm is 50
print(must_stop(limit_cm=50, gap_cm=40))  # named, so order is free
print(f"{time_to_wall_s(100, 20):.1f} s to the wall")
