"""The worst pairing error for several ways of lining up pictures and joint readings."""
from _streams import pairing_error

print("picture stamped  pairing rule  joint Hz   worst error")
for stamp, rule, hz in [("arrival", "latest", 20), ("arrival", "latest", 100),
                        ("capture", "latest", 20), ("capture", "nearest", 20),
                        ("capture", "interpolate", 20), ("capture", "latest", 100)]:
    error = pairing_error(stamp, rule, hz, delay_ms=100)
    print(f"{stamp:15s}  {rule:12s}  {hz:8d}   {error:5.2f} degrees")
