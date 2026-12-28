"""200 jobs under different checks and recoveries."""
from _jobs import shift

print("check  recovery limit  placed  help  false done  attempts")
for check, recovery, limit in [("none", "stop", 0), ("width", "stop", 0), ("both", "stop", 0),
                               ("both", "same", 2), ("both", "same", 5), ("both", "look", 2)]:
    c = shift(check, recovery, limit)
    print(f"{check:6} {recovery:8} {limit:5}  {c['placed']:6}  {c['help']:4}  "
          f"{c['false done']:10}  {c['attempts']:8}")
