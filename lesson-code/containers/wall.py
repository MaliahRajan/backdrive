import os
from pathlib import Path

stop_cm = int(os.environ.get("STOP_CM", "30"))   # a setting from outside
folder = os.environ.get("LOG_DIR")               # None if not set

gap_cm = 100
while gap_cm > stop_cm:
    gap_cm -= 10
print(f"stopped at {gap_cm} cm")

if folder:
    log = Path(folder) / "wall.log"
    with log.open("a") as f:                     # "a" adds to the end
        f.write(f"stopped at {gap_cm} cm\n")
    print(f"the log holds {len(log.read_text().splitlines())} line(s)")
