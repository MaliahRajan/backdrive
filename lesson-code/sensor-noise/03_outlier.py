# One wild reading, and three ways of dealing with it.
import statistics

readings = [50.3, 49.6, 50.1, 20.0, 49.8, 50.4, 49.9]   # cm; one echo came off something else

mean = statistics.mean(readings)
median = statistics.median(readings)
kept = [r for r in readings if abs(r - median) <= 3.0]  # 3 cm is our own choice

print("sorted:", sorted(readings))
print(f"mean of everything     {mean:.2f} cm")
print(f"median                 {median:.2f} cm")
print(f"mean after rejecting   {statistics.mean(kept):.2f} cm  ({len(readings) - len(kept)} thrown out)")
