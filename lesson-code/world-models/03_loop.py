"""Plan in the model, try for real, add what happened to the data, fit again."""
import numpy as np

from _world import DT, best, drive, features, fit, model, real, record

rows, change = record(2)                                 # start with gentle recordings
for turn in range(1, 4):
    kp, kd = best(model(fit((rows, change))))
    x = v = 0.0
    pushes, speeds, seen = [], [], []
    for _ in range(60):                                  # one real run, recorded
        u = kp * (1 - x) - kd * v
        x, new_v = real(x, v, u)
        pushes.append(u)
        speeds.append(v)
        seen.append((new_v - v) / DT)
        v = new_v
    print(f"round {turn}: kp={kp:2d} kd={kd:2d}  predicted {100 * drive(model(fit((rows, change))), kp, kd)[1]:4.1f} cm, "
          f"got {100 * drive(real, kp, kd)[1]:4.1f} cm, biggest push asked {max(map(abs, pushes)):.0f}")
    rows = np.vstack([rows, features(pushes, speeds)])
    change = np.concatenate([change, seen])
