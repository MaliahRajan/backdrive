# Run wall.py directly, without Docker, twice in an empty folder.
import os
import subprocess
import sys
import tempfile

with tempfile.TemporaryDirectory() as folder:
    env = dict(os.environ, LOG_DIR=folder, STOP_CM="30")
    for attempt in (1, 2):
        print(f"run {attempt}:")
        sys.stdout.flush()
        subprocess.run([sys.executable, "wall.py"], env=env, check=True)
