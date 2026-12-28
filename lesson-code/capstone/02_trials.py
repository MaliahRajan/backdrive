# The same settings, judged on different numbers of trials.
import importlib.util
import sys
from pathlib import Path

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("mission", Path(__file__).with_name("01_mission.py"))
mission = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mission)

for trials in [5, 20, 100, 1000]:
    count, _ = mission.run(threshold=0.8, retries=3, check="width", marker=True, trials=trials)
    print(f"{trials:5d} trials: {100 * count['done'] / trials:5.1f}% done")
